import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { parseCardExtractionJson, parseWeddingCardText } from "@/lib/card-import";
import { jsonError, jsonOk, unauthorized } from "@/lib/http";
import { getLlmConfig, isLlmConfigured } from "@/lib/llm";
import { rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  cardText: z.string().max(8000).optional().default(""),
  imageDataUrl: z.string().max(4_000_000).optional().default(""),
});

const EXTRACTION_PROMPT = `Extract all Indian wedding details from this wedding card into valid JSON ONLY (no markdown, no explanation):
{
  "groomName": "",
  "brideName": "",
  "groomNameHi": "",
  "brideNameHi": "",
  "monogram": "",
  "groomParents": "",
  "brideParents": "",
  "invitationLine": "",
  "weddingDate": "YYYY-MM-DDTHH:MM:00+05:30",
  "weddingTime": "",
  "venueName": "",
  "venueAddress": "",
  "whatsappNumber": "",
  "rsvpMessage": "",
  "events": [{"name": "", "hindiName": "", "date": "YYYY-MM-DD", "time": "", "venue": "", "description": ""}]
}`;

function canCallPublicVisionLlm() {
  if (!isLlmConfigured()) return false;
  const { baseUrl } = getLlmConfig();
  if (
    process.env.NODE_ENV === "production" &&
    (baseUrl.includes("127.0.0.1") || baseUrl.includes("localhost"))
  ) {
    return false;
  }
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const rl = await rateLimit(`import-card:${session.id}`, 15, 60_000);
    if (!rl.ok) return jsonError("Too many card imports. Please wait a minute.", 429);

    const { cardText, imageDataUrl } = bodySchema.parse(await req.json());
    if (!cardText.trim() && !imageDataUrl.trim()) {
      return jsonError("Upload a wedding card image or paste the card text.", 400);
    }

    // 1. Try AI / Vision extraction if configured and reachable.
    if (canCallPublicVisionLlm()) {
      const cfg = getLlmConfig();
      const userContent: Array<
        { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }
      > = [
        {
          type: "text",
          text: cardText.trim()
            ? `${EXTRACTION_PROMPT}\n\nCard text:\n${cardText.trim()}`
            : EXTRACTION_PROMPT,
        },
      ];
      if (imageDataUrl.startsWith("data:image/")) {
        userContent.push({ type: "image_url", image_url: { url: imageDataUrl } });
      }
      try {
        const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model,
            temperature: 0.1,
            max_tokens: 1400,
            messages: [
              {
                role: "system",
                content: "You extract structured Indian wedding card data as strict JSON.",
              },
              { role: "user", content: userContent },
            ],
          }),
          signal: AbortSignal.timeout(25_000),
          cache: "no-store",
        });
        if (res.ok) {
          const json = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const raw = json.choices?.[0]?.message?.content || "";
          const aiPatch = parseCardExtractionJson(raw);
          if (aiPatch) {
            return jsonOk({ ok: true, source: "ai", patch: aiPatch });
          }
        }
      } catch {
        // Fall through to deterministic text parser below
      }
    }

    // 2. Deterministic parser for pasted card text.
    if (cardText.trim()) {
      const patch = parseWeddingCardText(cardText);
      if (Object.keys(patch).length > 0) {
        return jsonOk({ ok: true, source: "parser", patch });
      }
    }

    // 3. Image uploaded without pasted text and without live Vision LLM.
    return jsonOk({
      ok: true,
      source: "image_only",
      patch: null,
      message:
        "Card image attached! Paste the text from your card (names, dates, venue, events) below to auto-fill all fields immediately.",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid input", 400);
    return jsonError("Could not process wedding card", 500);
  }
}

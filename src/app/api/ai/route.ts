import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { jsonError, jsonOk, unauthorized } from "@/lib/http";
import {
  chatCompletion,
  generateWeddingCopy,
  getLlmConfig,
  isLlmConfigured,
  listReadyModels,
  LlmError,
} from "@/lib/llm";
import { rateLimit } from "@/lib/rate-limit";

const weddingTaskSchema = z.object({
  task: z.enum([
    "invitationLine",
    "coupleBio",
    "loveStory",
    "tagline",
    "eventDescription",
    "whatsappInvite",
    "hindiNames",
  ]),
  groomName: z.string().max(120).optional(),
  brideName: z.string().max(120).optional(),
  groomParents: z.string().max(200).optional(),
  brideParents: z.string().max(200).optional(),
  weddingDate: z.string().max(80).optional(),
  venueName: z.string().max(160).optional(),
  venueAddress: z.string().max(240).optional(),
  eventName: z.string().max(120).optional(),
  language: z.enum(["en", "hi", "both"]).optional(),
  tone: z.enum(["warm", "royal", "playful", "traditional"]).optional(),
  extraNotes: z.string().max(500).optional(),
});

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string().min(1).max(8000),
      }),
    )
    .min(1)
    .max(20),
  model: z.string().min(1).max(120).optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(16).max(2048).optional(),
});

const aiRequestSchema = z.union([weddingTaskSchema, chatSchema]);

export async function GET(req: NextRequest) {
  try {
    await requireSession();
  } catch {
    return unauthorized();
  }

  const cfg = getLlmConfig();
  const configured = isLlmConfigured();
  const shouldPing = req.nextUrl.searchParams.get("ping") === "1";

  if (!shouldPing || !configured) {
    return jsonOk({
      ok: true,
      configured,
      model: cfg.model,
      fallbackModel: cfg.fallbackModel,
    });
  }

  try {
    const models = await listReadyModels();
    return jsonOk({
      ok: true,
      configured,
      reachable: true,
      model: cfg.model,
      fallbackModel: cfg.fallbackModel,
      readyModelCount: models.length,
    });
  } catch (err) {
    if (err instanceof LlmError) {
      return jsonOk({
        ok: true,
        configured,
        reachable: false,
        model: cfg.model,
        fallbackModel: cfg.fallbackModel,
        error: err.message,
      });
    }
    return jsonError("Could not inspect LLM health", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const rl = await rateLimit(`ai:${session.id}`, 20, 60_000);
    if (!rl.ok) {
      return jsonError("Too many AI requests. Please wait a moment.", 429);
    }

    const parsed = aiRequestSchema.parse(await req.json());

    if ("task" in parsed) {
      const result = await generateWeddingCopy(parsed);
      return jsonOk({
        ok: true,
        text: result.text,
        hindiNames: result.hindiNames,
        model: result.model,
        routedVia: result.routedVia,
        latencyMs: result.latencyMs,
        usage: result.usage,
      });
    }

    const result = await chatCompletion({
      messages: parsed.messages,
      model: parsed.model,
      temperature: parsed.temperature,
      maxTokens: parsed.maxTokens,
    });

    return jsonOk({
      ok: true,
      text: result.text,
      model: result.model,
      routedVia: result.routedVia,
      latencyMs: result.latencyMs,
      usage: result.usage,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid AI request", 400);
    }
    if (err instanceof LlmError) {
      return jsonError(err.message, err.status);
    }
    return jsonError("AI generation failed", 500);
  }
}

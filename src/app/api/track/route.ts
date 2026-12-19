import { NextRequest } from "next/server";
import { z } from "zod";
import { isBotUserAgent, respectDoNotTrack } from "@/lib/invite/track-utils";
import { jsonError, jsonOk } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getWeddingById, getWeddingBySlug, recordAnalytics } from "@/lib/store";
import type { AnalyticsEvent } from "@/lib/schema";

const trackBodySchema = z.object({
  weddingId: z.string().optional(),
  slug: z.string().optional(),
  type: z.enum([
    "view",
    "open",
    "rsvp",
    "share",
    "music_on",
    "calendar",
    "map",
    "gallery",
    "shagun",
  ] as const),
  guestId: z.string().optional(),
  sessionId: z.string().min(1).max(80),
  device: z.enum(["m", "d", "t"]),
});

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (isBotUserAgent(ua)) {
    return jsonOk({ ok: true, skipped: "bot" });
  }
  if (respectDoNotTrack(req.headers.get("dnt"))) {
    return jsonOk({ ok: true, skipped: "dnt" });
  }

  try {
    const body = trackBodySchema.parse(await req.json());
    if (!body.weddingId && !body.slug) {
      return jsonError("weddingId or slug required", 400);
    }

    const wedding = body.weddingId
      ? await getWeddingById(body.weddingId)
      : await getWeddingBySlug(body.slug!);
    if (!wedding) return jsonError("Wedding not found", 404);

    const slug = wedding.slug;
    if (slug.startsWith("demo-")) {
      return jsonOk({ ok: true, skipped: "demo" });
    }

    const ip = clientIp(req.headers);
    const limited = await rateLimit(
      `track:${ip}:${body.sessionId}:${wedding.id}`,
      120,
      60 * 60 * 1000,
    );
    if (!limited.ok) {
      return jsonError("Rate limited", 429);
    }

    await recordAnalytics({
      weddingId: wedding.id,
      type: body.type as AnalyticsEvent["type"],
      sessionId: body.sessionId,
      device: body.device,
      guestId: body.guestId,
    });

    return jsonOk({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid payload", 400);
    }
    return jsonError("Could not record event", 500);
  }
}
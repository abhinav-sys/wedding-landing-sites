import { NextRequest } from "next/server";
import { z } from "zod";
import { createRsvp, getWeddingById, getWeddingBySlug } from "@/lib/store";
import { jsonError, jsonOk, notFound } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { normalizeRsvpFunctions, rsvpSubmitBodySchema } from "@/lib/rsvp";

export async function POST(req: NextRequest) {
  try {
    const body = rsvpSubmitBodySchema.parse(await req.json());
    if (!body.weddingId && !body.slug) {
      return jsonError("weddingId or slug required", 400);
    }

    const wedding = body.weddingId
      ? await getWeddingById(body.weddingId)
      : await getWeddingBySlug(body.slug!);

    if (!wedding) return notFound("Wedding not found");
    if (!wedding.data.rsvpEnabled) {
      return jsonError("RSVP is disabled for this wedding", 403);
    }
    const limited = await rateLimit(
      `rsvp:${clientIp(req.headers)}:${wedding.id}`,
      8,
      60 * 60 * 1000,
    );
    if (!limited.ok) {
      return jsonError("Too many RSVPs from this network. Please try again later.", 429);
    }

    const attending = body.attending ?? true;
    const normalized = normalizeRsvpFunctions(
      wedding.data.events,
      attending,
      body.mealChoice,
      body.functions,
    );
    if (!normalized.ok) {
      return jsonError(normalized.error, 400);
    }

    const rsvp = await createRsvp({
      weddingId: wedding.id,
      name: body.name,
      guests: body.guests,
      phone: body.phone,
      message: body.message,
      attending,
      mealChoice: normalized.value.mealChoice,
      functions: normalized.value.functions,
    });

    return jsonOk({ ok: true, rsvp }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid RSVP", 400);
    }
    return jsonError("Could not submit RSVP", 500);
  }
}

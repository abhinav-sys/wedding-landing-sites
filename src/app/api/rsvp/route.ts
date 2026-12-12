import { NextRequest } from "next/server";
import { z } from "zod";
import { sendRsvpNotification } from "@/lib/email";
import { jsonError, jsonOk, notFound } from "@/lib/http";
import { generateEditToken, hashEditToken } from "@/lib/invite/tokens";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  clampRsvpGuestCounts,
  isRsvpDeadlinePassed,
  normalizeRsvpFunctions,
  rsvpSubmitBodySchema,
} from "@/lib/rsvp";
import type { WeddingRecord } from "@/lib/schema";
import {
  createRsvp,
  findRsvpByEditTokenHash,
  getGuestById,
  getWeddingById,
  getWeddingBySlug,
  recordAnalytics,
  updateRsvp,
} from "@/lib/store";

async function resolveGuest(wedding: WeddingRecord, guestId?: string) {
  if (!guestId) return null;
  const guest = await getGuestById(guestId);
  if (!guest || guest.weddingId !== wedding.id) return null;
  return guest;
}

export async function POST(req: NextRequest) {
  try {
    const body = rsvpSubmitBodySchema.parse(await req.json());
    if (body.website) {
      return jsonOk({ ok: true, rsvp: null }, { status: 201 });
    }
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

    if (isRsvpDeadlinePassed(wedding.data.rsvpDeadline) && !body.editToken) {
      return jsonError("RSVP deadline has passed", 403);
    }

    const limited = await rateLimit(
      `rsvp:${clientIp(req.headers)}:${wedding.id}`,
      8,
      60 * 60 * 1000,
    );
    if (!limited.ok) {
      return jsonError("Too many RSVPs from this network. Please try again later.", 429);
    }

    const guestRow = await resolveGuest(wedding, body.guestId);
    const capped = clampRsvpGuestCounts(
      { ...body, functions: body.functions },
      guestRow,
      wedding.data.maxGuestsDefault ?? 10,
    );

    const attending = body.attending ?? true;
    const normalized = normalizeRsvpFunctions(
      wedding.data.events,
      attending,
      body.mealChoice,
      capped.functions,
    );
    if (!normalized.ok) {
      return jsonError(normalized.error, 400);
    }

    let rsvp;
    let editToken: string | undefined;

    if (body.editToken) {
      const existing = await findRsvpByEditTokenHash(
        wedding.id,
        hashEditToken(body.editToken),
      );
      if (!existing) {
        return jsonError("Invalid edit link", 400);
      }
      rsvp =
        (await updateRsvp(existing.id, {
          name: body.name,
          guests: capped.guests,
          phone: body.phone,
          message: body.message,
          attending,
          mealChoice: normalized.value.mealChoice,
          functions: normalized.value.functions,
          editTokenHash: existing.editTokenHash,
        })) || undefined;
      editToken = body.editToken;
    } else {
      editToken = generateEditToken();
      rsvp = await createRsvp({
        weddingId: wedding.id,
        name: body.name,
        guests: capped.guests,
        phone: body.phone,
        message: body.message,
        attending,
        mealChoice: normalized.value.mealChoice,
        functions: normalized.value.functions,
        editTokenHash: hashEditToken(editToken),
        guestId: guestRow?.id,
      });
    }

    if (!rsvp) {
      return jsonError("Could not save RSVP", 500);
    }

    void recordAnalytics({
      weddingId: wedding.id,
      type: "rsvp",
      sessionId: `rsvp_${rsvp.id}`,
      device: "m",
      guestId: guestRow?.id || "",
    });

    void sendRsvpNotification(wedding, rsvp);

    return jsonOk({ ok: true, rsvp, editToken }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid RSVP", 400);
    }
    return jsonError("Could not submit RSVP", 500);
  }
}
import { promises as fs } from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { dataBackend } from "@/lib/env";
import { extForGuestImage, guestPhotoTooLarge, isGuestImageType } from "@/lib/guest-photos";
import { jsonError, jsonOk, notFound } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createGuestPhoto, getWeddingById, getWeddingBySlug, listGuestPhotos } from "@/lib/store";
import { getServiceClient } from "@/lib/supabase/admin";

const bodySchema = z.object({
  weddingId: z.string().optional(),
  slug: z.string().optional(),
  guestName: z.string().trim().min(1).max(80),
  caption: z.string().max(140).optional(),
  dataUrl: z.string().min(32),
  width: z.number().int().positive().max(8000).optional(),
  height: z.number().int().positive().max(8000).optional(),
});

function parseDataUrl(dataUrl: string) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mime: match[1], data: match[2] };
}

export async function GET(req: NextRequest) {
  const weddingId = req.nextUrl.searchParams.get("weddingId") || "";
  const slug = req.nextUrl.searchParams.get("slug") || "";
  const wedding = weddingId
    ? await getWeddingById(weddingId)
    : slug
      ? await getWeddingBySlug(slug)
      : null;
  if (!wedding) return notFound("Wedding not found");
  const photos = await listGuestPhotos(wedding.id, true);
  return jsonOk({ ok: true, photos });
}

export async function POST(req: NextRequest) {
  try {
    const body = bodySchema.parse(await req.json());
    if (!body.weddingId && !body.slug) return jsonError("weddingId or slug required", 400);
    const wedding = body.weddingId
      ? await getWeddingById(body.weddingId)
      : await getWeddingBySlug(body.slug!);
    if (!wedding) return notFound("Wedding not found");
    if (!wedding.data.photoWallEnabled) return jsonError("The photo wall is closed", 403);

    const limited = await rateLimit(
      `guest-photo:${clientIp(req.headers)}:${wedding.id}`,
      6,
      60 * 60 * 1000,
    );
    if (!limited.ok) return jsonError("Too many photos from this network. Please try later.", 429);

    const parsed = parseDataUrl(body.dataUrl);
    if (!parsed || !isGuestImageType(parsed.mime)) {
      return jsonError("Use a JPEG, PNG, WebP, or GIF photo", 400);
    }
    const buffer = Buffer.from(parsed.data, "base64");
    if (guestPhotoTooLarge(buffer.byteLength)) {
      return jsonError("Photo is too large (max 2MB after compress)", 400);
    }

    const filename = `${Date.now()}-${nanoid(8)}.${extForGuestImage(parsed.mime)}`;
    let url = "";

    if (dataBackend() === "supabase") {
      const supabase = getServiceClient();
      if (!supabase) return jsonError("Storage is not configured", 500);
      const objectPath = `guests/${wedding.id}/${filename}`;
      const { error } = await supabase.storage.from("wedding-media").upload(objectPath, buffer, {
        contentType: parsed.mime,
        upsert: false,
      });
      if (error) return jsonError(error.message, 500);
      url = supabase.storage.from("wedding-media").getPublicUrl(objectPath).data.publicUrl;
    } else {
      const dir = path.join(process.cwd(), ".data", "guest-photos", wedding.id);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, filename), buffer);
      url = `/media/guests/${wedding.id}/${filename}`;
    }

    const photo = await createGuestPhoto({
      weddingId: wedding.id,
      url,
      guestName: body.guestName,
      caption: body.caption,
      width: body.width,
      height: body.height,
    });
    return jsonOk({ ok: true, photo }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid photo", 400);
    return jsonError("Could not save photo", 500);
  }
}

import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { getWeddingById, listGuestPhotos, setGuestPhotoStatus } from "@/lib/store";

type Ctx = { params: Promise<{ id: string; photoId: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id, photoId } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();
    const body = z.object({ status: z.enum(["pending", "approved", "rejected"]) }).parse(await req.json());
    const rows = await listGuestPhotos(id, false);
    if (!rows.some((row) => row.id === photoId)) return notFound("Photo not found");
    const photo = await setGuestPhotoStatus(photoId, body.status);
    return jsonOk({ ok: true, photo });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError("Invalid request", 400);
    return jsonError("Could not update photo", 500);
  }
}

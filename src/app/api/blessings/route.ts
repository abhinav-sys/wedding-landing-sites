import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, notFound } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { cleanAmountNote } from "@/lib/shagun";
import { createBlessing, getWeddingById, getWeddingBySlug, listBlessings } from "@/lib/store";

const bodySchema = z.object({
  weddingId: z.string().optional(),
  slug: z.string().optional(),
  name: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(500),
  sentShagun: z.boolean().optional(),
  amountNote: z.string().max(40).optional(),
});

export async function GET(req: NextRequest) {
  const weddingId = req.nextUrl.searchParams.get("weddingId") || "";
  const slug = req.nextUrl.searchParams.get("slug") || "";
  const wedding = weddingId
    ? await getWeddingById(weddingId)
    : slug
      ? await getWeddingBySlug(slug)
      : null;
  if (!wedding) return notFound("Wedding not found");
  const blessings = await listBlessings(wedding.id, true);
  return jsonOk({ ok: true, blessings });
}

export async function POST(req: NextRequest) {
  try {
    const body = bodySchema.parse(await req.json());
    if (!body.weddingId && !body.slug) return jsonError("weddingId or slug required", 400);
    const wedding = body.weddingId
      ? await getWeddingById(body.weddingId)
      : await getWeddingBySlug(body.slug!);
    if (!wedding) return notFound("Wedding not found");
    if (!wedding.data.shagunEnabled) return jsonError("Shagun blessings are closed", 403);

    const limited = await rateLimit(
      `blessing:${clientIp(req.headers)}:${wedding.id}`,
      5,
      60 * 60 * 1000,
    );
    if (!limited.ok) return jsonError("Too many blessings from this network. Please try later.", 429);

    const blessing = await createBlessing({
      weddingId: wedding.id,
      name: body.name,
      message: body.message,
      sentShagun: body.sentShagun,
      amountNote: cleanAmountNote(body.amountNote),
    });
    return jsonOk({ ok: true, blessing }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid blessing", 400);
    return jsonError("Could not save blessing", 500);
  }
}

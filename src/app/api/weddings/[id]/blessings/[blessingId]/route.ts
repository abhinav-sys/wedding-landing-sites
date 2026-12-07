import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { getWeddingById, listBlessings, setBlessingHidden } from "@/lib/store";

type Ctx = { params: Promise<{ id: string; blessingId: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id, blessingId } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") return forbidden();
    const body = z.object({ hidden: z.boolean() }).parse(await req.json());
    const rows = await listBlessings(id, false);
    if (!rows.some((row) => row.id === blessingId)) return notFound("Blessing not found");
    const blessing = await setBlessingHidden(blessingId, body.hidden);
    return jsonOk({ ok: true, blessing });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof z.ZodError) return jsonError("Invalid request", 400);
    return jsonError("Could not update blessing", 500);
  }
}

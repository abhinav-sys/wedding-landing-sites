import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { getWeddingById, updateWedding } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    const updated = await updateWedding(id, { published: true });
    return jsonOk({ ok: true, wedding: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    return jsonError("Could not publish", 500);
  }
}

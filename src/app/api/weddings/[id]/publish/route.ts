import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getWeddingById, updateWedding } from "@/lib/store";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }

    const updated = await updateWedding(id, { published: true });
    revalidateTag("weddings", { expire: 0 });
    return jsonOk({ ok: true, wedding: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    return jsonError("Could not publish", 500);
  }
}

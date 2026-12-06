import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getWeddingById, markPaid } from "@/lib/store";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");

    const updated = await markPaid(id, {
      method: "upi",
      utr: wedding.utr || "",
    });
    return jsonOk({ ok: true, wedding: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return forbidden();
    }
    return jsonError("Could not approve UPI", 500);
  }
}

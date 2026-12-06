import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { finalizeWeddingPayment } from "@/lib/checkout";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { getWeddingById } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    const result = await finalizeWeddingPayment(id, {
      method: "upi",
      paymentId: wedding.utr ? `upi_${wedding.utr}` : undefined,
      utr: wedding.utr || "",
      amountPaise: wedding.amountPaise || undefined,
    });
    return jsonOk({ ok: true, fresh: result?.fresh ?? false, wedding: result?.wedding ?? null });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    return jsonError("Could not approve UPI", 500);
  }
}

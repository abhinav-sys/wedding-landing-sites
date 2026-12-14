import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { finalizeWeddingPayment } from "@/lib/checkout";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { getWeddingById } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z
  .object({
    utr: z.string().max(60).optional(),
    amountPaise: z.number().int().nonnegative().optional(),
    method: z.enum(["upi", "manual"]).optional(),
  })
  .optional();

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");

    const parsed = bodySchema.parse(await req.json().catch(() => ({})));
    const utr = parsed?.utr?.trim() || wedding.utr || "";
    const method = parsed?.method || (utr ? "upi" : "manual");
    const result = await finalizeWeddingPayment(id, {
      method,
      utr,
      paymentId: utr ? `upi_${utr}` : undefined,
      amountPaise: parsed?.amountPaise || wedding.amountPaise || undefined,
    });
    revalidateTag("weddings", { expire: 0 });
    return jsonOk({ ok: true, fresh: result?.fresh ?? false, wedding: result?.wedding ?? null });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid payload", 400);
    return jsonError("Could not grant access", 500);
  }
}

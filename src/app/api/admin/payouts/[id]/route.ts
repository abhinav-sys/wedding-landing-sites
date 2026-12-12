import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { setPayoutStatus } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const body = z
      .object({
        status: z.enum(["approved", "paid", "rejected"]),
        note: z.string().optional(),
      })
      .parse(await req.json());
    const payout = await setPayoutStatus(id, body.status, body.note || "");
    if (!payout) return jsonError("Payout not found", 404);
    return jsonOk({ ok: true, payout });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    if (err instanceof z.ZodError) return jsonError("Invalid payout action", 400);
    return jsonError("Could not update payout", 500);
  }
}

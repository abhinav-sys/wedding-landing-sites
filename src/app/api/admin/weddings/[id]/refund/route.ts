import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { refundWedding } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const body = z
      .object({ reason: z.string().optional() })
      .parse(await req.json().catch(() => ({})));
    const wedding = await refundWedding(id, body.reason || "admin refund");
    if (!wedding) return jsonError("Wedding not found", 404);
    return jsonOk({ ok: true, wedding });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    return jsonError("Could not refund", 500);
  }
}

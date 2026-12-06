import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { getWeddingById, submitUtr } from "@/lib/store";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({
  utr: z.string().min(4).max(64),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }

    const { utr } = bodySchema.parse(await req.json());
    const updated = await submitUtr(id, utr.trim());
    return jsonOk({ ok: true, wedding: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid UTR", 400);
    }
    return jsonError("Could not submit UPI payment", 500);
  }
}

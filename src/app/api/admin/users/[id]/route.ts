import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { FOLLOWUP_STATUSES } from "@/lib/schema";
import { updateUser } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name: z.string().max(100).optional(),
  phone: z.string().max(30).optional(),
  followupStatus: z.enum(FOLLOWUP_STATUSES).optional(),
  followupNote: z.string().max(500).optional(),
  nextFollowupAt: z.string().max(40).optional(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const body = patchSchema.parse(await req.json());
    const user = await updateUser(id, body);
    if (!user) return notFound("Customer not found");
    return jsonOk({ ok: true, user });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid input", 400);
    return jsonError("Could not update customer", 500);
  }
}

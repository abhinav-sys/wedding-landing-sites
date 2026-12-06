import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { getReferralSettings, saveReferralSettings } from "@/lib/store";

const bodySchema = z.object({
  phase1AmountPaise: z.number().int().positive().optional(),
  phase2AmountPaise: z.number().int().positive().optional(),
  phase1SaleLimit: z.number().int().nonnegative().optional(),
  forcedPhase: z.union([z.literal(1), z.literal(2), z.null()]).optional(),
  refundWindowDays: z.number().int().nonnegative().optional(),
  attributionDays: z.number().int().positive().optional(),
  discountEnabled: z.boolean().optional(),
  discountPaise: z.number().int().nonnegative().optional(),
  sitePricePaise: z.number().int().positive().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    return jsonOk({ ok: true, settings: await getReferralSettings() });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    return jsonError("Could not load settings", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const patch = bodySchema.parse(await req.json());
    const settings = await saveReferralSettings(patch);
    return jsonOk({ ok: true, settings });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    if (err instanceof z.ZodError) return jsonError("Invalid settings", 400);
    return jsonError("Could not save settings", 500);
  }
}

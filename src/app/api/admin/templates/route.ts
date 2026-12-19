import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { getCatalog, updateCatalogEntry } from "@/lib/template-catalog-store";

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80).optional(),
  tier: z.enum(["standard", "premium", "luxury"]).optional(),
  priceInr: z.number().int().min(0).max(1_000_000).optional(),
  status: z.enum(["live", "coming_soon", "hidden"]).optional(),
  listed: z.boolean().optional(),
  blurb: z.string().max(240).optional(),
});

function authError(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
  if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
  return null;
}

export async function GET() {
  try {
    await requireAdmin();
    return jsonOk({ ok: true, templates: await getCatalog({ fresh: true }) });
  } catch (err) {
    return authError(err) || jsonError("Could not load templates", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { id, ...patch } = patchSchema.parse(await req.json());
    const entry = await updateCatalogEntry(id, patch);
    if (!entry) return jsonError("Template not found", 404);
    return jsonOk({ ok: true, template: entry });
  } catch (err) {
    if (err instanceof z.ZodError) return jsonError("Invalid template update", 400);
    return authError(err) || jsonError("Could not update template", 500);
  }
}

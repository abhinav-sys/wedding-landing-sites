import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { CatalogError, getCatalog, updateCatalogEntry } from "@/lib/template-catalog-store";

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80).optional(),
  tier: z.string().min(1).optional(),
  /** null means "use the category price". */
  priceOverride: z.number().int().min(1).max(1_000_000).nullable().optional(),
  status: z.enum(["live", "coming_soon", "hidden"]).optional(),
  listed: z.boolean().optional(),
  badge: z.enum(["", "new", "popular"]).optional(),
  blurb: z.string().max(240).optional(),
  sort: z.number().int().optional(),
});

function authError(err: unknown) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
  if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
  return null;
}

export async function GET() {
  try {
    await requireAdmin();
    const { tiers, entries } = await getCatalog({ fresh: true });
    return jsonOk({ ok: true, tiers, templates: entries });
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
    revalidatePath("/");
    revalidatePath("/templates");
    return jsonOk({ ok: true, template: entry });
  } catch (err) {
    if (err instanceof z.ZodError) return jsonError("Invalid template update", 400);
    if (err instanceof CatalogError) return jsonError(err.message, 409);
    return authError(err) || jsonError("Could not update template", 500);
  }
}

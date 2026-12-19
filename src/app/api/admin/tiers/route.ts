import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";
import { CatalogError, deleteTier, saveTier } from "@/lib/template-catalog-store";

const tierSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,30}$/),
  name: z.string().trim().min(1).max(40),
  priceInr: z.number().int().min(1).max(1_000_000),
  description: z.string().max(240),
  features: z.array(z.string().trim().min(1).max(80)).max(10),
  sort: z.number().int(),
  active: z.boolean(),
});

function fail(err: unknown, fallback: string) {
  if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
  if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
  if (err instanceof z.ZodError) return jsonError("Check the category name and price", 400);
  if (err instanceof CatalogError) return jsonError(err.message, 409);
  return jsonError(fallback, 500);
}

const refresh = () => {
  revalidatePath("/");
  revalidatePath("/templates");
};

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const tier = await saveTier(tierSchema.parse(await req.json()));
    refresh();
    return jsonOk({ ok: true, tier });
  } catch (err) {
    return fail(err, "Could not save category");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    await deleteTier(req.nextUrl.searchParams.get("id") || "");
    refresh();
    return jsonOk({ ok: true });
  } catch (err) {
    return fail(err, "Could not delete category");
  }
}

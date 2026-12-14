import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { TEMPLATE_IDS, weddingDataSchema } from "@/lib/schema";
import { getWeddingById, updateWedding } from "@/lib/store";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }
    return jsonOk({ ok: true, wedding });
  } catch {
    return unauthorized();
  }
}

const patchSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS).optional(),
  slug: z.string().min(2).optional(),
  plan: z.enum(["standard", "premium"]).optional(),
  data: weddingDataSchema.partial().optional(),
  published: z.boolean().optional(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }

    const body = patchSchema.parse(await req.json());
    const updated = await updateWedding(id, {
      templateId: body.templateId,
      slug: body.slug,
      plan: body.plan,
      published: body.published,
      data: body.data
        ? ({ ...wedding.data, ...body.data } as typeof wedding.data)
        : undefined,
    });
    revalidateTag("weddings", { expire: 0 });
    return jsonOk({ ok: true, wedding: updated });

  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof Error && err.message === "Slug already taken") {
      return jsonError("Slug already taken", 409);
    }
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid payload", 400);
    }
    return jsonError("Could not update wedding", 500);
  }
}

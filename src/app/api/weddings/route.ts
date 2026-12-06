import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { TEMPLATE_IDS } from "@/lib/schema";
import { createWedding, listWeddingsForUser } from "@/lib/store";
import { jsonError, jsonOk, unauthorized } from "@/lib/http";

export async function GET() {
  try {
    const session = await requireSession();
    const weddings = await listWeddingsForUser(session.id);
    return jsonOk({ ok: true, weddings });
  } catch {
    return unauthorized();
  }
}

const createSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS),
  slug: z.string().min(2).optional(),
  data: z.record(z.string(), z.any()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = createSchema.parse(await req.json());
    const wedding = await createWedding({
      userId: session.id,
      templateId: body.templateId,
      slug: body.slug,
      data: body.data as Parameters<typeof createWedding>[0]["data"],
    });
    return jsonOk({ ok: true, wedding }, { status: 201 });
  } catch (err) {

    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid payload", 400);
    }
    return jsonError("Could not create wedding", 500);
  }
}

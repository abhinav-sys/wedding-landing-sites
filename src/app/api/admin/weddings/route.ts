import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { DEMO_COUPLE } from "@/lib/demo-data";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import { TEMPLATE_IDS } from "@/lib/schema";
import { createWedding, getUserById } from "@/lib/store";

const bodySchema = z.object({
  userId: z.string().min(1),
  groomName: z.string().min(1).max(80),
  brideName: z.string().min(1).max(80),
  templateId: z.enum(TEMPLATE_IDS).optional().default("royal-temple"),
  weddingDate: z.string().optional(),
  venueName: z.string().optional(),
  venueAddress: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = bodySchema.parse(await req.json());
    const user = await getUserById(parsed.userId);
    if (!user) return notFound("Customer not found");

    const wedding = await createWedding({
      userId: user.id,
      templateId: parsed.templateId,
      data: {
        ...DEMO_COUPLE,
        groomName: parsed.groomName.trim(),
        brideName: parsed.brideName.trim(),
        monogram: `${parsed.groomName.trim()[0]?.toUpperCase() || "G"} ❖ ${parsed.brideName.trim()[0]?.toUpperCase() || "B"}`,
        weddingDate: parsed.weddingDate || DEMO_COUPLE.weddingDate,
        venueName: parsed.venueName?.trim() || DEMO_COUPLE.venueName,
        venueAddress: parsed.venueAddress?.trim() || DEMO_COUPLE.venueAddress,
        gallery: [],
      },
    });
    return jsonOk({ ok: true, wedding }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return unauthorized();
    if (err instanceof Error && err.message === "FORBIDDEN") return forbidden();
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid input", 400);
    return jsonError("Could not create wedding for customer", 500);
  }
}

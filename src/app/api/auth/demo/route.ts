import { NextRequest } from "next/server";
import { z } from "zod";
import { demoLogin } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";

const bodySchema = z
  .object({
    email: z.string().email().optional(),
  })
  .optional();

export async function POST(req: NextRequest) {
  try {
    let email: string | undefined;
    try {
      const raw = await req.json();
      const parsed = bodySchema.parse(raw);
      email = parsed?.email;
    } catch {
      email = undefined;
    }
    const user = await demoLogin(email || "demo@kalash.site");
    return jsonOk({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch {
    return jsonError("Demo login failed", 500);
  }
}

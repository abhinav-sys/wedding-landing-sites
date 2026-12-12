import { NextRequest } from "next/server";
import { z } from "zod";
import { demoLogin } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { attributeFromCookies } from "@/lib/referral-cookie";

const bodySchema = z
  .object({
    email: z.string().email().optional(),
  })
  .optional();

export async function POST(req: NextRequest) {
  try {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_LOGIN !== "true") {
      return jsonError("Demo login is turned off on the live site.", 403);
    }
    const limited = await rateLimit(`demo:${clientIp(req.headers)}`, 20, 60 * 60 * 1000);
    if (!limited.ok) return jsonError("Too many demo sign-ins. Please wait.", 429);

    let email: string | undefined;
    try {
      const raw = await req.json();
      const parsed = bodySchema.parse(raw);
      email = parsed?.email;
    } catch {
      email = undefined;
    }
    const user = await demoLogin(email || "demo@kalash.site");
    await attributeFromCookies(user.id);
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

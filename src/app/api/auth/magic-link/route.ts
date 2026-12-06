import { NextRequest } from "next/server";
import { z } from "zod";
import { createMagicLink } from "@/lib/store";
import { appUrl, jsonError, jsonOk } from "@/lib/http";

const bodySchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = bodySchema.parse(await req.json());
    const { token } = await createMagicLink(body.email);
    const magicUrl = appUrl(`/api/auth/callback?token=${token}`);

    // Local / demo mode: no email provider configured — return the link directly.
    const hasEmailProvider = Boolean(process.env.RESEND_API_KEY);
    if (!hasEmailProvider) {
      return jsonOk({
        ok: true,
        mode: "local",
        magicUrl,
        message: "Magic link ready (local demo mode).",
      });
    }

    // Email sending can be wired later; still return ok without exposing token.
    return jsonOk({
      ok: true,
      mode: "email",
      message: "Check your inbox for a sign-in link.",
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid email", 400);
    }
    return jsonError("Could not create magic link", 500);
  }
}

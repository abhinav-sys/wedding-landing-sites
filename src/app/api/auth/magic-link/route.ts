import { NextRequest } from "next/server";
import { z } from "zod";
import { sendMagicLinkEmail } from "@/lib/email";
import { dataBackend } from "@/lib/env";
import { appUrl, jsonError, jsonOk } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createMagicLink } from "@/lib/store";
import { createSupabaseServer } from "@/lib/supabase/server";

const bodySchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = body.email.toLowerCase();
    const limited = await rateLimit(`magic:${clientIp(req.headers)}:${email}`, 5, 60 * 60 * 1000);
    if (!limited.ok) return jsonError("Too many sign-in emails. Please wait and try again.", 429);

    if (dataBackend() === "supabase") {
      const supabase = await createSupabaseServer();
      if (!supabase) return jsonError("Supabase auth is not configured", 500);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: appUrl("/api/auth/supabase/callback") },
      });
      if (error) return jsonError(error.message, 400);
      return jsonOk({
        ok: true,
        mode: "supabase",
        message: "Check your email for a sign-in link.",
      });
    }

    const { token } = await createMagicLink(email);
    const magicUrl = appUrl(`/api/auth/callback?token=${token}`);
    if (process.env.RESEND_API_KEY) {
      const sent = await sendMagicLinkEmail(email, magicUrl);
      if (!sent.sent) return jsonError("Could not send the sign-in email", 502);
      return jsonOk({
        ok: true,
        mode: "email",
        message: "Check your inbox for a sign-in link.",
      });
    }

    // Showing the link in the reply would let anyone sign in as anyone.
    if (process.env.NODE_ENV === "production") return jsonError("Email sign-in is not configured", 503);
    return jsonOk({
      ok: true,
      mode: "local",
      magicUrl,
      message: "Magic link ready (local demo mode).",
    });
  } catch (err) {
    if (err instanceof z.ZodError) return jsonError(err.issues[0]?.message || "Invalid email", 400);
    if (err instanceof Error && err.message.includes("Supabase env")) {
      return jsonError(err.message, 500);
    }
    return jsonError("Could not create magic link", 500);
  }
}

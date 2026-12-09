import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as callbackGet } from "./route";
import { POST as logoutPost } from "../../logout/route";

describe("supabase Google OAuth callback & logout", () => {
  it("redirects with google_failed when provider returns error or missing code", async () => {
    const reqErr = new NextRequest("https://kalash.kalash-weddings.workers.dev/api/auth/supabase/callback?error=access_denied");
    const resErr = await callbackGet(reqErr);
    expect(resErr.status).toBe(307);
    expect(resErr.headers.get("location")).toBe(
      "https://kalash.kalash-weddings.workers.dev/login?error=google_failed",
    );

    const reqNoCode = new NextRequest("https://kalash.kalash-weddings.workers.dev/api/auth/supabase/callback");
    const resNoCode = await callbackGet(reqNoCode);
    expect(resNoCode.status).toBe(307);
    expect(resNoCode.headers.get("location")).toBe(
      "https://kalash.kalash-weddings.workers.dev/login?error=google_failed",
    );
  });

  it("logout clears kalash_session and sb-* cookies directly on the redirect response", async () => {
    const req = new NextRequest("https://kalash.kalash-weddings.workers.dev/api/auth/logout", {
      method: "POST",
      headers: {
        accept: "text/html",
        cookie: "kalash_session=abc; sb-proj-auth-token=xyz",
      },
    });
    const res = await logoutPost(req);
    expect(res.status).toBe(303);
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    const joined = setCookies.join("\n");
    expect(joined).toContain("kalash_session=;");
    expect(joined).toContain("sb-proj-auth-token=;");
  });
});

import { NextResponse, type NextRequest } from "next/server";
import { REFERRAL_COOKIE, REFERRAL_COOKIE_MAX_AGE_SECONDS } from "@/lib/referral";
import { isPublicEntry } from "@/lib/template-catalog";
import { getCatalog } from "@/lib/template-catalog-store";

const SESSION_COOKIE = "kalash_session";

function getAuthSecret(): Uint8Array | null {
  const raw = process.env.AUTH_SECRET?.trim();
  if (!raw || raw.length < 16 || raw.includes("change-me")) {
    return null;
  }
  return new TextEncoder().encode(raw);
}

async function isAdminCookie(request: NextRequest): Promise<boolean> {
  const secret = getAuthSecret();
  if (!secret) return false;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const { jwtVerify } = await import("jose");
    const { payload } = await jwtVerify(token, secret);
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Draft template gate: only live listed templates are public on /demo/<id>.
  // Draft templates 404 on live unless localhost dev or signed-in ADMIN_EMAIL.
  if (pathname.startsWith("/demo/")) {
    const seg = pathname.slice("/demo/".length).split("/")[0];
    const { tiers, entries } = await getCatalog();
    const entry = entries.find((e) => e.id === seg);
    if (!entry || !isPublicEntry(entry, tiers)) {
      const host = (request.headers.get("host") || "").toLowerCase();
      const isLocal = host.includes("localhost") || host.startsWith("127.0.0.1");
      if (!isLocal && !(await isAdminCookie(request))) {
        return NextResponse.rewrite(new URL("/404-draft-blocked", request.url), { status: 404 });
      }
    }
    if (!request.nextUrl.searchParams.has("ref")) {
      return NextResponse.next();
    }
  }

  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref || !/^[a-zA-Z0-9]{4,16}$/.test(ref)) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  response.cookies.set(REFERRAL_COOKIE, ref.toUpperCase(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
  });
  return response;
}

export const config = {
  matcher: [
    "/demo/:path*",
    {
      source: "/",
      has: [{ type: "query", key: "ref" }],
    },
  ],
};

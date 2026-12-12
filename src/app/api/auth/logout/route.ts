import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, detachSessionCookie } from "@/lib/auth";
import { jsonOk, requestOrigin } from "@/lib/http";

export async function POST(req: NextRequest) {
  try {
    await clearSessionCookie();
  } catch {
    /* ignore outside request store */
  }
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html") || req.headers.get("content-type")?.includes("form")) {
    const res = NextResponse.redirect(new URL("/", requestOrigin(req)), 303);
    return detachSessionCookie(res, req);
  }
  const res = jsonOk({ ok: true });
  return detachSessionCookie(res, req);
}

export async function GET(req: NextRequest) {
  try {
    await clearSessionCookie();
  } catch {
    /* ignore outside request store */
  }
  const res = NextResponse.redirect(new URL("/", requestOrigin(req)), 303);
  return detachSessionCookie(res, req);
}

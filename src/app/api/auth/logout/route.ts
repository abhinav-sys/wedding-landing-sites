import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { appUrl, jsonOk } from "@/lib/http";

export async function POST(req: NextRequest) {
  await clearSessionCookie();
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html") || req.headers.get("content-type")?.includes("form")) {
    return NextResponse.redirect(new URL("/", appUrl()), 303);
  }
  return jsonOk({ ok: true });
}

export async function GET() {
  await clearSessionCookie();
  return NextResponse.redirect(new URL("/", appUrl()), 303);
}

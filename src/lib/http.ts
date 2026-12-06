import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function unauthorized(message = "Unauthorized") {
  return jsonError(message, 401);
}

export function forbidden(message = "Forbidden") {
  return jsonError(message, 403);
}

export function notFound(message = "Not found") {
  return jsonError(message, 404);
}

export function appUrl(path = "") {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
  const normalized = base.startsWith("http") ? base : `https://${base}`;
  return `${normalized}${path.startsWith("/") ? path : `/${path}`}`;
}

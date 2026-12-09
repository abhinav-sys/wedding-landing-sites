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

export function requestOrigin(req: Request): string {
  const fwdHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = fwdHost || req.headers.get("host")?.split(",")[0]?.trim();
  if (host) {
    const fwdProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const proto =
      fwdProto ||
      (req.url.startsWith("https://")
        ? "https"
        : host.startsWith("localhost") || host.startsWith("127.0.0.1")
          ? "http"
          : "https");
    return `${proto}://${host}`;
  }
  try {
    return new URL(req.url).origin;
  } catch {
    return appUrl("");
  }
}

export function isSecureRequest(req: Request): boolean {
  const fwdProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (fwdProto) return fwdProto === "https";
  return req.url.startsWith("https://");
}

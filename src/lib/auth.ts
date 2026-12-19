import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { isSecureRequest } from "@/lib/http";
import { getUserById, upsertUser } from "@/lib/store";

const COOKIE = "kalash_session";
// Without a real secret the live site refuses to sign or accept sessions.
function secret() {
  const value = process.env.AUTH_SECRET || (process.env.NODE_ENV === "production" ? "" : "kalash-dev-secret-change-me-in-production");
  if (!value) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(value);
}

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin";
};

async function signSession(user: SessionUser) {
  return new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
}

export async function setSessionCookie(user: SessionUser) {
  const token = await signSession(user);
  const jar = await cookies();
  jar.set(COOKIE, token, sessionCookieOptions);
}

/** Attach kalash_session onto a Route Handler redirect/response (OpenNext-safe). */
export async function attachSessionCookie(
  response: NextResponse,
  user: SessionUser,
  req?: NextRequest,
) {
  const token = await signSession(user);
  response.cookies.set(COOKIE, token, {
    ...sessionCookieOptions,
    secure: req ? isSecureRequest(req) : sessionCookieOptions.secure,
  });
  return response;
}

/** Clear kalash_session and any Supabase cookies directly on a Route Handler response. */
export function detachSessionCookie(response: NextResponse, req?: NextRequest) {
  const secure = req ? isSecureRequest(req) : sessionCookieOptions.secure;
  response.cookies.set(COOKIE, "", {
    ...sessionCookieOptions,
    secure,
    maxAge: 0,
  });
  if (req) {
    for (const c of req.cookies.getAll()) {
      if (c.name.startsWith("sb-")) {
        response.cookies.set(c.name, "", {
          path: "/",
          sameSite: "lax",
          secure,
          maxAge: 0,
        });
      }
    }
  }
  return response;
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const id = payload.sub;
    if (!id) return null;
    const user = await getUserById(id);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name || "",
      role: user.role,
    };
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.role !== "admin") throw new Error("FORBIDDEN");
  return session;
}

/** Dev/demo convenience: instant login without email provider. */
export async function demoLogin(email = "demo@kalash.site") {
  const user = await upsertUser(email, email.startsWith("abhinav") ? "Abhinav" : "Demo Couple");
  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name || "",
    role: user.role,
  });
  return user;
}

import { createHash, randomBytes } from "crypto";

export function generateEditToken(): string {
  return randomBytes(24).toString("base64url");
}

export function hashEditToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyEditToken(token: string, hash: string): boolean {
  if (!token || !hash) return false;
  return hashEditToken(token) === hash;
}
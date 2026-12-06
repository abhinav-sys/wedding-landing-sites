import { promises as fs } from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { jsonError, jsonOk, unauthorized } from "@/lib/http";

const bodySchema = z.object({
  dataUrl: z.string().min(32).optional(),
  base64: z.string().min(32).optional(),
  filename: z.string().optional(),
  mimeType: z.string().optional(),
});

function parseDataUrl(dataUrl: string) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mime: match[1], data: match[2] };
}

function extFromMime(mime: string) {
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("svg")) return "svg";
  return "jpg";
}

export async function POST(req: NextRequest) {
  try {
    await requireSession();
    const body = bodySchema.parse(await req.json());

    let mime = body.mimeType || "image/jpeg";
    let b64 = body.base64 || "";

    if (body.dataUrl) {
      const parsed = parseDataUrl(body.dataUrl);
      if (!parsed) return jsonError("Invalid data URL", 400);
      mime = parsed.mime;
      b64 = parsed.data;
    }

    if (!b64) return jsonError("base64 or dataUrl required", 400);
    if (!mime.startsWith("image/")) {
      return jsonError("Only image uploads are allowed", 400);
    }

    const buffer = Buffer.from(b64, "base64");
    if (buffer.byteLength > 8 * 1024 * 1024) {
      return jsonError("Image too large (max 8MB)", 400);
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const ext = extFromMime(mime);
    const finalName = `${Date.now()}-${nanoid(8)}.${ext}`;
    const filePath = path.join(uploadsDir, finalName);
    await fs.writeFile(filePath, buffer);

    const url = `/uploads/${finalName}`;
    return jsonOk({
      ok: true,
      url,
      filename: finalName,
      originalName: body.filename || null,
      bytes: buffer.byteLength,
    });

  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof z.ZodError) {
      return jsonError(err.issues[0]?.message || "Invalid upload", 400);
    }
    return jsonError("Upload failed", 500);
  }
}

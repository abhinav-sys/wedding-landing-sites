import { promises as fs } from "fs";
import path from "path";
import { NextRequest } from "next/server";

type Ctx = { params: Promise<{ weddingId: string; file: string }> };

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

/** Serves guest photos written after `next start`, which does not pick up new public/ files. */
export async function GET(_req: NextRequest, ctx: Ctx) {
  const { weddingId, file } = await ctx.params;
  if (!/^[\w-]+$/.test(weddingId) || !/^[\w.-]+$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  const ext = file.split(".").pop()?.toLowerCase() || "";
  const mime = MIME[ext];
  if (!mime) return new Response("Not found", { status: 404 });

  const root = path.join(process.cwd(), ".data", "guest-photos");
  const full = path.join(root, weddingId, file);
  if (!full.startsWith(root)) return new Response("Not found", { status: 404 });

  try {
    const bytes = await fs.readFile(full);
    return new Response(bytes, {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

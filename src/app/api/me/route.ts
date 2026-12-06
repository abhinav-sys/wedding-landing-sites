import { getSession } from "@/lib/auth";
import { jsonOk, unauthorized } from "@/lib/http";

export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();
  return jsonOk({ ok: true, user: session });
}

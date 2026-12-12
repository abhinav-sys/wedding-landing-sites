import { getSession } from "@/lib/auth";
import { jsonOk } from "@/lib/http";

export async function GET() {
  const session = await getSession();
  return jsonOk({ ok: true, authenticated: Boolean(session), user: session ?? null });
}

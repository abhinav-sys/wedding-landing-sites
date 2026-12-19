import { getCatalog } from "@/lib/template-catalog-store";
import { jsonOk } from "@/lib/http";

export async function GET() {
  const catalog = (await getCatalog()).filter((e) => e.listed && e.status !== "hidden");
  return jsonOk({ ok: true, templates: catalog });
}

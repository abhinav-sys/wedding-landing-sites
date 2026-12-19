import { isPublicEntry } from "@/lib/template-catalog";
import { getCatalog } from "@/lib/template-catalog-store";
import { jsonOk } from "@/lib/http";

export async function GET() {
  const { tiers, entries } = await getCatalog();
  return jsonOk({
    ok: true,
    tiers: tiers.filter((t) => t.active),
    templates: entries.filter((e) => isPublicEntry(e, tiers)),
  });
}

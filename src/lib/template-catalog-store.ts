import { dataBackend } from "@/lib/env";
import { getServiceClient } from "@/lib/supabase/admin";
import { CATALOG_SEED, type CatalogEntry } from "@/lib/template-catalog";

type Row = {
  id: string; name: string; tier: CatalogEntry["tier"]; price_inr: number;
  status: CatalogEntry["status"]; listed: boolean; blurb: string; accent: string; sort: number;
};

const fromRow = (r: Row): CatalogEntry => ({
  id: r.id, name: r.name, tier: r.tier, priceInr: r.price_inr, status: r.status,
  listed: r.listed, blurb: r.blurb, accent: r.accent, sort: r.sort,
});

let cache: { at: number; data: CatalogEntry[] } | null = null;

/** Live catalog: DB rows over the code seed (seed fills anything the DB lacks). */
export async function getCatalog(opts: { fresh?: boolean } = {}): Promise<CatalogEntry[]> {
  if (dataBackend() !== "supabase") return CATALOG_SEED;
  if (!opts.fresh && cache && Date.now() - cache.at < 30_000) return cache.data;
  try {
    const supabase = getServiceClient();
    if (!supabase) return CATALOG_SEED;
    const { data, error } = await supabase.from("templates").select("*").order("sort");
    if (error || !data) return CATALOG_SEED;
    const rows = new Map((data as Row[]).map((r) => [r.id, fromRow(r)]));
    const merged = [...rows.values(), ...CATALOG_SEED.filter((s) => !rows.has(s.id))].sort((a, b) => a.sort - b.sort);
    cache = { at: Date.now(), data: merged };
    return merged;
  } catch {
    return CATALOG_SEED;
  }
}

export async function templatePricePaise(templateId: string): Promise<number | null> {
  const hit = (await getCatalog()).find((e) => e.id === templateId);
  return hit ? hit.priceInr * 100 : null;
}

export type CatalogPatch = Partial<Pick<CatalogEntry, "name" | "tier" | "priceInr" | "status" | "listed" | "blurb">>;

export async function updateCatalogEntry(id: string, patch: CatalogPatch): Promise<CatalogEntry | null> {
  const current = (await getCatalog({ fresh: true })).find((e) => e.id === id);
  if (!current) return null;
  const next = { ...current, ...patch };
  if (dataBackend() === "supabase") {
    const supabase = getServiceClient();
    if (!supabase) throw new Error("Supabase service role is not configured");
    const { error } = await supabase.from("templates").upsert({
      id, name: next.name, tier: next.tier, price_inr: next.priceInr, status: next.status,
      listed: next.listed, blurb: next.blurb, accent: next.accent, sort: next.sort,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    cache = null;
  }
  return next;
}

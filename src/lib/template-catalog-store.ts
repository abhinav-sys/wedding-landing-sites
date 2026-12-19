import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { dataBackend, supabaseEnv } from "@/lib/env";
import { getServiceClient } from "@/lib/supabase/admin";
import { CATALOG_SEED, TIER_SEED, type CatalogEntry, type PriceTier } from "@/lib/template-catalog";

export type Catalog = { tiers: PriceTier[]; entries: CatalogEntry[] };

type Row = {
  id: string; name: string; tier: string; price_inr: number | null; badge?: CatalogEntry["badge"];
  status: CatalogEntry["status"]; listed: boolean; blurb: string; accent: string; sort: number;
};
type TierRow = {
  id: string; name: string; price_inr: number; description: string; features: string[]; sort: number; active: boolean;
};

const fromRow = (r: Row): CatalogEntry => ({
  id: r.id, name: r.name, tier: r.tier, priceInr: r.price_inr ?? 0, priceOverride: r.price_inr,
  badge: r.badge ?? "", status: r.status, listed: r.listed, blurb: r.blurb, accent: r.accent, sort: r.sort,
});

const fromTierRow = (r: TierRow): PriceTier => ({
  id: r.id, name: r.name, priceInr: r.price_inr, description: r.description,
  features: r.features || [], sort: r.sort, active: r.active,
});

/** Saved rows win over the seed; every entry gets its effective price. */
function assemble(tiers: PriceTier[], saved: CatalogEntry[]): Catalog {
  const byId = new Map(saved.map((e) => [e.id, e]));
  const entries = [...saved, ...CATALOG_SEED.filter((s) => !byId.has(s.id))]
    .map((e) => ({
      ...e,
      priceInr:
        e.priceOverride ??
        tiers.find((t) => t.id === e.tier)?.priceInr ??
        CATALOG_SEED.find((s) => s.id === e.id)?.priceInr ??
        e.priceInr,
    }))
    .sort((a, b) => a.sort - b.sort);
  return { tiers: [...tiers].sort((a, b) => a.sort - b.sort), entries };
}

// Local JSON store: admin edits live in catalog.json beside db.json.
const localFile = () => path.join(path.resolve(process.env.KALASH_DATA_DIR || ".data"), "catalog.json");

async function readLocal(): Promise<Partial<Catalog>> {
  try {
    return JSON.parse(await readFile(localFile(), "utf8")) as Partial<Catalog>;
  } catch {
    return {};
  }
}

async function writeLocal(next: Partial<Catalog>) {
  await mkdir(path.dirname(localFile()), { recursive: true });
  await writeFile(localFile(), JSON.stringify(next, null, 2));
}

let cache: { at: number; data: Catalog } | null = null;

/**
 * The deploy build on CI has only the public key. The catalog is public data, so
 * prerendering reads it with that key. A failed read stops the build instead of
 * baking the seed prices into the site.
 */
async function readForBuild(url: string, anon: string): Promise<Catalog> {
  const supabase = createClient(url, anon, { auth: { persistSession: false } });
  const [templates, tiers] = await Promise.all([
    supabase.from("templates").select("*"),
    supabase.from("price_tiers").select("*"),
  ]);
  if (templates.error || tiers.error || !templates.data?.length || !tiers.data?.length) {
    throw new Error(`Could not read the template catalog: ${templates.error?.message ?? tiers.error?.message ?? "no rows"}`);
  }
  const rows = (templates.data as Row[]).map(fromRow);
  const visible = new Set(rows.map((r) => r.id));
  const data = assemble((tiers.data as TierRow[]).map(fromTierRow), rows);
  // The public key cannot see unlisted rows, so the seed must not list them again.
  return { ...data, entries: data.entries.map((e) => (visible.has(e.id) ? e : { ...e, listed: false })) };
}

export async function getCatalog(opts: { fresh?: boolean } = {}): Promise<Catalog> {
  const { url, anon, service } = supabaseEnv();
  if (process.env.NEXT_PHASE === "phase-production-build" && url && anon && !service) {
    return readForBuild(url, anon);
  }
  if (dataBackend() !== "supabase") {
    const local = await readLocal();
    return assemble(local.tiers ?? TIER_SEED, local.entries ?? []);
  }
  if (!opts.fresh && cache && Date.now() - cache.at < 30_000) return cache.data;
  const seed = () => assemble(TIER_SEED, []);
  try {
    const supabase = getServiceClient();
    if (!supabase) return seed();
    const [templates, tiers] = await Promise.all([
      supabase.from("templates").select("*"),
      supabase.from("price_tiers").select("*"),
    ]);
    if (templates.error || !templates.data) return seed();
    const data = assemble(
      // Before migration 013 the tiers table does not exist yet.
      tiers.data?.length ? (tiers.data as TierRow[]).map(fromTierRow) : TIER_SEED,
      (templates.data as Row[]).map(fromRow),
    );
    cache = { at: Date.now(), data };
    return data;
  } catch {
    return seed();
  }
}

export async function templatePricePaise(templateId: string): Promise<number | null> {
  const hit = (await getCatalog()).entries.find((e) => e.id === templateId);
  return hit ? hit.priceInr * 100 : null;
}

export type CatalogPatch = Partial<
  Pick<CatalogEntry, "name" | "tier" | "priceOverride" | "status" | "listed" | "badge" | "blurb" | "sort">
>;

function serviceClient() {
  const supabase = getServiceClient();
  if (!supabase) throw new Error("Supabase service role is not configured");
  return supabase;
}

export class CatalogError extends Error {}

export async function updateCatalogEntry(id: string, patch: CatalogPatch): Promise<CatalogEntry | null> {
  const { tiers, entries } = await getCatalog({ fresh: true });
  const current = entries.find((e) => e.id === id);
  if (!current) return null;
  const next = { ...current, ...patch };
  const tier = tiers.find((t) => t.id === next.tier);
  if (!tier) throw new CatalogError("That category does not exist");
  next.priceInr = next.priceOverride ?? tier.priceInr;
  if (dataBackend() === "supabase") {
    const { error } = await serviceClient().from("templates").upsert({
      id, name: next.name, tier: next.tier, price_inr: next.priceOverride, badge: next.badge,
      status: next.status, listed: next.listed, blurb: next.blurb, accent: next.accent, sort: next.sort,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    cache = null;
  } else {
    const local = await readLocal();
    await writeLocal({ ...local, entries: [...(local.entries ?? []).filter((e) => e.id !== id), next] });
  }
  return next;
}

export async function saveTier(tier: PriceTier): Promise<PriceTier> {
  if (dataBackend() === "supabase") {
    const { error } = await serviceClient().from("price_tiers").upsert({
      id: tier.id, name: tier.name, price_inr: tier.priceInr, description: tier.description,
      features: tier.features, sort: tier.sort, active: tier.active,
    });
    if (error) throw new Error(error.message);
    cache = null;
  } else {
    const local = await readLocal();
    const tiers = local.tiers ?? TIER_SEED;
    await writeLocal({ ...local, tiers: [...tiers.filter((t) => t.id !== tier.id), tier] });
  }
  return tier;
}

export async function deleteTier(id: string): Promise<void> {
  const { entries } = await getCatalog({ fresh: true });
  if (entries.some((e) => e.tier === id)) {
    throw new CatalogError("Move its designs to another category first");
  }
  if (dataBackend() === "supabase") {
    const { error } = await serviceClient().from("price_tiers").delete().eq("id", id);
    if (error) throw new Error(error.message);
    cache = null;
  } else {
    const local = await readLocal();
    await writeLocal({ ...local, tiers: (local.tiers ?? TIER_SEED).filter((t) => t.id !== id) });
  }
}

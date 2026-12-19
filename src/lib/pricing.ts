import { isPublicEntry, type CatalogBadge, type PriceTier } from "@/lib/template-catalog";
import { getCatalog, templatePricePaise } from "@/lib/template-catalog-store";
import { PRICE_INR, STARTING_PRICE_INR } from "@/lib/utils";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateId } from "@/lib/schema";
import type { TemplateMeta } from "@/templates/types";

export type StorefrontTemplate = TemplateMeta & { tier: string; badge: CatalogBadge };

/** What a template costs today. The catalog is the source of truth. */
export async function templatePriceInr(templateId: string): Promise<number> {
  const paise = await templatePricePaise(templateId);
  return paise === null ? PRICE_INR : paise / 100;
}

/** Public designs with live names and prices, plus the categories that hold them. */
export async function storefront(): Promise<{
  templates: StorefrontTemplate[];
  tiers: PriceTier[];
  startingPriceInr: number;
}> {
  const catalog = await getCatalog();
  // Only designs that exist in code can be shown.
  const templates = catalog.entries.flatMap((e) => {
    const meta = TEMPLATE_META_SYNC[e.id as TemplateId];
    if (!meta || !isPublicEntry(e, catalog.tiers)) return [];
    return [{ ...meta, name: e.name, blurb: e.blurb || meta.blurb, priceTierInr: e.priceInr, tier: e.tier, badge: e.badge }];
  });
  const tiers = catalog.tiers.filter((t) => templates.some((x) => x.tier === t.id));
  const startingPriceInr = templates.length ? Math.min(...templates.map((t) => t.priceTierInr)) : STARTING_PRICE_INR;
  return { templates, tiers, startingPriceInr };
}

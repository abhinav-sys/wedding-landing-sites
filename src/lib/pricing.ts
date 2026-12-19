import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import { getCatalog, templatePricePaise } from "@/lib/template-catalog-store";
import { PRICE_INR } from "@/lib/utils";

/** What a template costs today. The `templates` table is the source of truth. */
export async function templatePriceInr(templateId: string): Promise<number> {
  const paise = await templatePricePaise(templateId);
  return paise === null ? PRICE_INR : paise / 100;
}

/** Listed templates carrying their live catalog price instead of the code default. */
export async function listedTemplatesWithPrices() {
  const prices = new Map((await getCatalog()).map((e) => [e.id, e.priceInr]));
  return LISTED_TEMPLATE_LIST.map((t) => ({ ...t, priceTierInr: prices.get(t.id) ?? t.priceTierInr }));
}

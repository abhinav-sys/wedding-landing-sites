/**
 * Template catalog: tiers, prices and visibility.
 *
 * The `templates` table in Supabase (migrations 010 and 011) is the live source
 * of truth; admins edit it there. This seed is the fallback when the DB is
 * unreachable or the app runs on the local JSON store.
 */
export type CatalogTier = "standard" | "premium" | "luxury";
export type CatalogStatus = "live" | "coming_soon" | "hidden";

export type CatalogEntry = {
  id: string;
  name: string;
  tier: CatalogTier;
  priceInr: number;
  status: CatalogStatus;
  listed: boolean;
  blurb: string;
  accent: string;
  sort: number;
};

export const TIER_LABEL: Record<CatalogTier, string> = {
  standard: "Standard",
  premium: "Premium",
  luxury: "Luxury",
};

const standard = (id: string, name: string, blurb: string, accent: string, sort: number): CatalogEntry => ({
  id, name, tier: "standard", priceInr: 299, status: "live", listed: true, blurb, accent, sort,
});

const luxury = (
  id: string, name: string, blurb: string, accent: string, sort: number,
  status: CatalogStatus = "coming_soon",
): CatalogEntry => ({
  id, name, tier: "luxury", priceInr: 2999, status, listed: true, blurb, accent, sort,
});

const UNBUILT: [string, string, string, string][] = [
  ["tea-hill-morning", "Tea Hill Morning", "Mist lifting off terraced tea gardens.", "#3E6B4F"],
  ["coral-shore", "Coral Shore", "A seaside mandap at low tide.", "#C8644B"],
  ["kite-terrace", "Kite Terrace", "Rooftops and paper kites in a winter sky.", "#2E5AA8"],
  ["indigo-loom", "Indigo Loom", "Block-printed cloth unrolling into the story.", "#26336B"],
  ["mango-orchard", "Mango Orchard", "A swing and fairy lights among mango trees.", "#9A7B12"],
  ["snow-deodar", "Snow Deodar", "A hill wedding among deodars and first snow.", "#4A6274"],
  ["clay-and-conch", "Clay and Conch", "Terracotta panels and conch-shell white.", "#9C4A2F"],
  ["midnight-jasmine", "Midnight Jasmine", "Jasmine strings opening in the dark.", "#1D2340"],
];

export const CATALOG_SEED: CatalogEntry[] = [
  // Premium: the flagship royal template stays on the premium price.
  {
    id: "royal-temple", name: "Royal Temple", tier: "premium", priceInr: 1499, status: "live", listed: true,
    blurb: "Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.", accent: "#7A1F2B", sort: 10,
  },
  // Standard (₹299)
  standard("peacock-garden", "Peacock Garden", "Emerald peacock feathers and garden romance.", "#0E6B5C", 20),
  standard("rajasthani-palace", "Rajasthani Palace", "Jharokha windows, pink-stone haveli arches, desert sunset.", "#8B3A1A", 21),
  standard("kerala-temple", "Kerala Temple", "Temple lamps, banana leaf green and kasavu gold.", "#B8860B", 22),
  standard("minimal-floral", "Minimal Floral", "Quiet, airy florals for a modern ceremony.", "#C9607A", 23),
  standard("anand-karaj", "Anand Karaj", "Respectful Sikh wedding invitation with Gurbani motifs.", "#1F3A5F", 24),
  standard("lotus-pond", "Lotus Pond", "Still water, lotus blooms and soft dawn light.", "#D26A8A", 25),
  standard("mughal-marble", "Mughal Marble", "Inlaid marble, arches and a royal courtyard.", "#2F4F4F", 26),
  standard("sindoor-maroon", "Sindoor Maroon", "Deep maroon and gold — a classic bridal palette.", "#7A1230", 27),
  // Luxury (₹2,999). Unbuilt designs stay unlisted until their scene exists.
  luxury("deepotsav-ghat", "Deepotsav Ghat", "Light the lamps and drift down a dusk river under marigold arches.", "#12414A", 100, "live"),
  { ...luxury("banyan-vows", "Banyan Vows", "Ribbons and lanterns under an old banyan tree.", "#2F4A2A", 101, "live"), listed: false },
  { ...luxury("monsoon-courtyard", "Monsoon Courtyard", "Rain on a tiled courtyard with brass pots.", "#23505C", 102, "live"), listed: false },
  { ...luxury("saffron-caravan", "Saffron Caravan", "A desert journey of tents and camel bells.", "#B5651D", 103, "live"), listed: false },
  ...UNBUILT.map(([id, name, blurb, accent], i) => ({ ...luxury(id, name, blurb, accent, 104 + i), listed: false })),
];

export const CATALOG_BY_ID: Record<string, CatalogEntry> = Object.fromEntries(
  CATALOG_SEED.map((entry) => [entry.id, entry]),
);

export function priceForTemplatePaise(templateId: string, catalog: CatalogEntry[] = CATALOG_SEED): number | null {
  const hit = catalog.find((entry) => entry.id === templateId);
  return hit ? hit.priceInr * 100 : null;
}

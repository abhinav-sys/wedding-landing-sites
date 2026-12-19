/**
 * Template catalog: price categories (tiers), designs and visibility.
 *
 * The `price_tiers` and `templates` tables in Supabase (migrations 010-013) are
 * the live source of truth; admins edit them. This seed is the fallback when the
 * DB is unreachable, and the starting data for the local JSON store.
 */
export type CatalogStatus = "live" | "coming_soon" | "hidden";
export type CatalogBadge = "" | "new" | "popular";

export type PriceTier = {
  id: string;
  name: string;
  priceInr: number;
  description: string;
  features: string[];
  sort: number;
  active: boolean;
};

export type CatalogEntry = {
  id: string;
  name: string;
  /** A PriceTier id. */
  tier: string;
  /** What a buyer pays: the override if set, else the category price. */
  priceInr: number;
  priceOverride: number | null;
  status: CatalogStatus;
  listed: boolean;
  badge: CatalogBadge;
  blurb: string;
  accent: string;
  sort: number;
};

export const TIER_SEED: PriceTier[] = [
  {
    id: "standard", name: "Standard", priceInr: 299, sort: 10, active: true,
    description: "Elegant illustrated designs at an easy price.",
    features: ["Animated invitation", "RSVP dashboard", "WhatsApp links and QR code", "Live for 1 year"],
  },
  {
    id: "premium", name: "Premium", priceInr: 1499, sort: 20, active: true,
    description: "Our flagship Royal Temple experience.",
    features: ["Scroll-through temple story", "RSVP dashboard", "Hindi and English", "Live for 1 year"],
  },
  {
    id: "luxury", name: "Luxury", priceInr: 2999, sort: 30, active: true,
    description: "Interactive 3D scenes your guests walk through.",
    features: ["3D scenes with an opening moment", "RSVP dashboard", "Hindi and English", "Live for 1 year"],
  },
];

type SeedEntry = Omit<CatalogEntry, "priceInr" | "priceOverride" | "badge">;

const entry = (e: SeedEntry): CatalogEntry => ({
  ...e,
  badge: "",
  priceOverride: null,
  priceInr: TIER_SEED.find((t) => t.id === e.tier)!.priceInr,
});

const standard = (id: string, name: string, blurb: string, accent: string, sort: number) =>
  entry({ id, name, tier: "standard", status: "live", listed: true, blurb, accent, sort });

const luxury = (
  id: string, name: string, blurb: string, accent: string, sort: number,
  status: CatalogStatus = "coming_soon", listed = false,
) => entry({ id, name, tier: "luxury", status, listed, blurb, accent, sort });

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
  entry({
    id: "royal-temple", name: "Royal Temple", tier: "premium", status: "live", listed: true,
    blurb: "Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.", accent: "#7A1F2B", sort: 10,
  }),
  standard("peacock-garden", "Peacock Garden", "Emerald peacock feathers and garden romance.", "#0E6B5C", 20),
  standard("rajasthani-palace", "Rajasthani Palace", "Jharokha windows, pink-stone haveli arches, desert sunset.", "#8B3A1A", 21),
  standard("kerala-temple", "Kerala Temple", "Temple lamps, banana leaf green and kasavu gold.", "#B8860B", 22),
  standard("minimal-floral", "Minimal Floral", "Quiet, airy florals for a modern ceremony.", "#C9607A", 23),
  standard("anand-karaj", "Anand Karaj", "Respectful Sikh wedding invitation with Gurbani motifs.", "#1F3A5F", 24),
  standard("lotus-pond", "Lotus Pond", "Still water, lotus blooms and soft dawn light.", "#D26A8A", 25),
  standard("mughal-marble", "Mughal Marble", "Inlaid marble, arches and a royal courtyard.", "#2F4F4F", 26),
  standard("sindoor-maroon", "Sindoor Maroon", "Deep maroon and gold — a classic bridal palette.", "#7A1230", 27),
  // Unbuilt and unreviewed designs stay unlisted.
  luxury("deepotsav-ghat", "Deepotsav Ghat", "Light the lamps and drift down a dusk river under marigold arches.", "#12414A", 100, "live", true),
  luxury("banyan-vows", "Banyan Vows", "Ribbons and lanterns under an old banyan tree.", "#2F4A2A", 101, "live", true),
  luxury("monsoon-courtyard", "Monsoon Courtyard", "Rain on a tiled courtyard with brass pots.", "#23505C", 102, "live", true),
  luxury("saffron-caravan", "Saffron Caravan", "A desert journey of tents and camel bells.", "#B5651D", 103, "live", true),
  luxury("sheesh-mahal", "Sheesh Mahal", "Walk through chambers of mirror and gold, one for each celebration.", "#7A2A52", 99, "live", true),
  ...UNBUILT.map(([id, name, blurb, accent], i) => luxury(id, name, blurb, accent, 104 + i)),
];

/** Shown to the public: listed, live, and in an active category. */
export function isPublicEntry(e: CatalogEntry, tiers: PriceTier[]): boolean {
  return e.listed && e.status === "live" && tiers.some((t) => t.id === e.tier && t.active);
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoChrome } from "@/components/demo/DemoChrome";
import WeddingSite from "@/components/wedding/WeddingSite";
import { DEMO_COUPLE, TEMPLATE_META, listedTemplateMeta } from "@/lib/demo-data";
import { TEMPLATE_IDS, type TemplateId, type WeddingData } from "@/lib/schema";
import { templatePricePaise } from "@/lib/template-catalog-store";
import { preloadRoyalTempleHero } from "@/templates/royal-temple/preload-hero";

type Props = {
  params: Promise<{ templateId: string }>;
};

/** Local couple plate & distinct demo gallery crops (see docs/ASSET_LICENSES.md). */
const RT_COUPLE = "/templates/royal-temple/demo/hero-couple.webp";
const RT_GALLERY = [
  "/templates/royal-temple/demo/gallery-couple-1.webp",
  "/templates/royal-temple/demo/hero-couple.webp",
  "/templates/royal-temple/demo/gallery-couple-3.webp",
  "/templates/royal-temple/demo/gallery-bride-detail.webp",
  "/templates/royal-temple/demo/gallery-groom-detail.webp",
  "/templates/royal-temple/demo/gallery-pheras.webp",
  "/templates/royal-temple/demo/gallery-family.webp",
  "/templates/royal-temple/demo/gallery-celebration.webp",
];

/** 3D designs have no art kit of their own, so their demos use the shared photos. */
const PHOTO_DEMOS: TemplateId[] = ["deepotsav-ghat", "banyan-vows", "monsoon-courtyard", "saffron-caravan", "sheesh-mahal"];

function kitGallery(templateId: TemplateId): string[] {
  return [1, 2, 3, 4].map((n) => `/templates/${templateId}/demo/gallery-${n}.webp`);
}

function demoDataFor(templateId: TemplateId): WeddingData {
  if (templateId !== "royal-temple" && !PHOTO_DEMOS.includes(templateId)) {
    const gallery = kitGallery(templateId);
    return {
      ...DEMO_COUPLE,
      whatsappNumber: "919876543210",
      heroPhotoUrl: "",
      gallery: DEMO_COUPLE.gallery.map((item, i) => ({
        ...item,
        url: gallery[i % gallery.length],
      })),
    };
  }
  return {
    ...DEMO_COUPLE,
    whatsappNumber: "919876543210",
    musicUrl: DEMO_COUPLE.musicUrl || "/templates/royal-temple/audio/shehnai-loop.mp3",
    heroPhotoUrl: RT_COUPLE,
    gallery: DEMO_COUPLE.gallery.map((item, i) => ({
      ...item,
      url: RT_GALLERY[i % RT_GALLERY.length],
      caption: item.caption || `Moment ${i + 1}`,
    })),
  };
}

export const dynamic = "force-static";
// Price comes from the templates table, so admin edits show within an hour.
// Kept long because every refresh of every demo is a KV write.
export const revalidate = 3600;

async function demoPriceInr(id: TemplateId) {
  const paise = await templatePricePaise(id);
  return paise === null ? undefined : paise / 100;
}

export async function generateStaticParams() {
  return listedTemplateMeta().map((m) => ({ templateId: m.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { templateId } = await params;
  const meta = TEMPLATE_META[templateId as TemplateId];
  if (!meta) return { title: "Demo" };
  return {
    title: `${meta.name} demo`,
    description: meta.blurb,
  };
}

export default async function DemoTemplatePage({ params }: Props) {
  const { templateId } = await params;
  if (!TEMPLATE_IDS.includes(templateId as TemplateId)) notFound();
  const id = templateId as TemplateId;
  const isRoyal = id === "royal-temple";

  if (isRoyal) {
    preloadRoyalTempleHero();
  }

  return (
    <div
      className="min-h-screen"
      style={{ background: isRoyal ? "var(--kt-cream, #FFF6E5)" : undefined }}
      data-demo-template={id}
    >
      <DemoChrome templateId={id} priceInr={await demoPriceInr(id)} />
      <WeddingSite
        data={demoDataFor(id)}
        templateId={id}
        preview={false}
        demo
        showWatermark={false}
        slug={`demo-${id}`}
      />
    </div>
  );
}

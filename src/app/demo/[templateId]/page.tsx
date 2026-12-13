import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoChrome } from "@/components/demo/DemoChrome";
import WeddingSite from "@/components/wedding/WeddingSite";
import { DEMO_COUPLE, TEMPLATE_META, listedTemplateMeta } from "@/lib/demo-data";
import { TEMPLATE_IDS, type TemplateId, type WeddingData } from "@/lib/schema";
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

function kitGallery(templateId: TemplateId): string[] {
  return [1, 2, 3, 4].map((n) => `/templates/${templateId}/demo/gallery-${n}.webp`);
}

function demoDataFor(templateId: TemplateId): WeddingData {
  if (templateId !== "royal-temple") {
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
      <DemoChrome templateId={id} />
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

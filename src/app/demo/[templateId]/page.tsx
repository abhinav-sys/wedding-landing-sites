import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoChrome } from "@/components/demo/DemoChrome";
import WeddingSite from "@/components/wedding/WeddingSite";
import { DEMO_COUPLE, TEMPLATE_META } from "@/lib/demo-data";
import { TEMPLATE_IDS, type TemplateId, type WeddingData } from "@/lib/schema";

type Props = {
  params: Promise<{ templateId: string }>;
  searchParams: Promise<{ preview?: string }>;
};

/** Local couple plate & distinct demo gallery crops (see docs/ASSET_LICENSES.md). */
const RT_COUPLE = "/templates/royal-temple/layers/s2-couple-700w.webp";
const RT_GALLERY = [
  "/templates/royal-temple/demo/gallery-1.webp",
  "/templates/royal-temple/demo/gallery-2.webp",
  "/templates/royal-temple/demo/gallery-3.webp",
  "/templates/royal-temple/demo/gallery-4.webp",
];

function demoDataFor(templateId: TemplateId): WeddingData {
  if (templateId !== "royal-temple") {
    return {
      ...DEMO_COUPLE,
      whatsappNumber: "919876543210",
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

export async function generateStaticParams() {
  return TEMPLATE_IDS.map((templateId) => ({ templateId }));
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

export default async function DemoTemplatePage({ params, searchParams }: Props) {
  const { templateId } = await params;
  const sp = await searchParams;
  if (!TEMPLATE_IDS.includes(templateId as TemplateId)) notFound();
  const id = templateId as TemplateId;
  const isRoyal = id === "royal-temple";
  const isPreviewIframe = sp.preview === "1";

  return (
    <div
      className="min-h-screen"
      style={{ background: isRoyal ? "var(--kt-cream, #FFF6E5)" : undefined }}
      data-demo-template={id}
    >
      {isRoyal && (
        <>
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/scenes/s1-sky-m-640w.avif"
            imageSrcSet="/templates/royal-temple/scenes/s1-sky-m-640w.avif 640w"
            imageSizes="390px"
            media="(max-width: 1200px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/layers/s1-temple-540w.avif"
            imageSrcSet="/templates/royal-temple/layers/s1-temple-540w.avif 540w"
            imageSizes="400px"
            media="(max-width: 1200px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/scenes/s1-sky-2560w.avif"
            imageSrcSet="/templates/royal-temple/scenes/s1-sky-1080w.avif 1080w, /templates/royal-temple/scenes/s1-sky-2560w.avif 2560w"
            imageSizes="100vw"
            media="(min-width: 1201px)"
          />
          <link
            rel="preload"
            as="image"
            href="/templates/royal-temple/layers/s1-temple-1100w.avif"
            imageSrcSet="/templates/royal-temple/layers/s1-temple-820w.avif 820w, /templates/royal-temple/layers/s1-temple-1100w.avif 1100w"
            imageSizes="42vw"
            media="(min-width: 1201px)"
          />
        </>
      )}
      {!isPreviewIframe && <DemoChrome templateId={id} />}
      <WeddingSite
        data={demoDataFor(id)}
        templateId={id}
        preview={isPreviewIframe}
        demo
        showWatermark={false}
        slug={`demo-${id}`}
      />
    </div>
  );
}

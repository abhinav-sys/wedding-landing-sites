import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoChrome } from "@/components/demo/DemoChrome";
import WeddingSite from "@/components/wedding/WeddingSite";
import { DEMO_COUPLE, TEMPLATE_META } from "@/lib/demo-data";
import { TEMPLATE_IDS, type TemplateId, type WeddingData } from "@/lib/schema";

type Props = { params: Promise<{ templateId: string }> };

/** Local couple plate — avoids Unsplash ORB blocks on royal-temple demo. */
const RT_COUPLE = "/templates/royal-temple/layers/s2-couple-700w.webp";

function demoDataFor(templateId: TemplateId): WeddingData {
  if (templateId !== "royal-temple") return DEMO_COUPLE;
  return {
    ...DEMO_COUPLE,
    heroPhotoUrl: RT_COUPLE,
    gallery: DEMO_COUPLE.gallery.map((item, i) => ({
      ...item,
      url: RT_COUPLE,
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

export default async function DemoTemplatePage({ params }: Props) {
  const { templateId } = await params;
  if (!TEMPLATE_IDS.includes(templateId as TemplateId)) notFound();
  const id = templateId as TemplateId;
  const isRoyal = id === "royal-temple";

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
        preview
        demo
        showWatermark={false}
        slug={`demo-${id}`}
      />
    </div>
  );
}

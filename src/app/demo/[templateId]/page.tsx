import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  const meta = TEMPLATE_META[id];

  return (
    <div className="min-h-screen bg-forest-deep">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gold/20 bg-forest-deep/95 px-4 py-3 backdrop-blur">
        <div>
          <p className="font-display text-[10px] uppercase tracking-[0.25em] text-gold">
            Kalash demo
          </p>
          <p className="font-cormorant text-lg text-ivory">
            {meta.name} · {meta.hindiName}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/templates" className="btn-ghost !px-3 !py-2 text-xs">
            All templates
          </Link>
          <Link
            href={`/login?template=${id}`}
            className="btn-gold !px-3 !py-2 text-xs whitespace-nowrap"
          >
            Use this
          </Link>
        </div>
      </div>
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

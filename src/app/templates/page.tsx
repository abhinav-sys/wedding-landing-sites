import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplatePreviewArt } from "@/components/marketing/TemplatePreviewArt";
import { TEMPLATE_LIST } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Browse Kalash Indian wedding invitation templates — Royal Temple, Peacock Garden, Rajasthani Palace, and more.",
};

export default function TemplatesPage() {
  return (
    <div className="kalash-shell">
      <SiteHeader solid />
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <p className="section-label">Gallery</p>
        <h1 className="font-display text-4xl tracking-[0.14em] text-gold sm:text-5xl">
          TEMPLATES
        </h1>
        <p className="mt-2 brand-script text-4xl text-gold-soft">शैली चुनें</p>
        <p className="mt-6 max-w-2xl font-cormorant text-xl text-gold-soft/80">
          Every template is a full invitation mood. Open a live demo, then start
          your draft from the dashboard.
        </p>

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          {TEMPLATE_LIST.map((t) => (
            <article key={t.id} className="panel overflow-hidden">
              <TemplatePreviewArt templateId={t.id} className="h-56 w-full" />
              <div className="p-6">
                <p className="font-display text-xs uppercase tracking-[0.22em] text-gold">
                  {t.hindiName}
                </p>
                <h2 className="mt-2 font-playfair text-3xl text-ivory">{t.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-gold-soft/70">
                  {t.blurb}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/demo/${t.id}`} className="btn-gold !py-2.5 text-xs">
                    View live demo
                  </Link>
                  <Link
                    href={`/login?template=${t.id}`}
                    className="btn-ghost !py-2.5 text-xs"
                  >
                    Use this template
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

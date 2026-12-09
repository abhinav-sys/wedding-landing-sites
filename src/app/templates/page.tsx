import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplatesGallery } from "@/components/marketing/TemplatesGallery";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Royal Temple Template",
  description:
    "Explore Royal Temple — our hand-illustrated, scroll-animated Indian wedding invitation template.",
};

export default function TemplatesPage() {
  return (
    <MarketingShell>
      <SiteHeader solid />
      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-12 sm:py-16">
        <div className="product-container">
          <p className="product-eyebrow">The Collection</p>
          <h1 className="product-display-section mt-3 max-w-2xl">
            Royal Temple — hand-illustrated for Indian weddings.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--p-muted)]">
            Every scene is illustrated from scratch and animated on scroll. Personalise your names,
            events, venue map, and music for free — pay ₹999 only when you publish.
          </p>
        </div>
      </section>
      <TemplatesGallery templates={LISTED_TEMPLATE_LIST} />
      <SiteFooter />
    </MarketingShell>
  );
}

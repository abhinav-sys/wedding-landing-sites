import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplatesGallery } from "@/components/marketing/TemplatesGallery";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Wedding invite templates",
  description:
    "Browse Kalash wedding invitation templates — Royal Temple, Peacock Garden, Rajasthani Palace, Kerala Temple, and more.",
};

export default function TemplatesPage() {
  return (
    <MarketingShell>
      <SiteHeader solid />
      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-12 sm:py-16">
        <div className="product-container">
          <p className="product-eyebrow">The Collection</p>
          <h1 className="product-display-section mt-3 max-w-3xl">
            Hand-illustrated Indian wedding invites — pick a world, then make it yours.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--p-muted)]">
            Every template shares the same guest experience: opening ritual, bilingual copy,
            events, RSVP, venue map. The art, palette, and gate change. Build and edit free — pay
            ₹1,499 (GST included) only when you publish. Site stays live for 1 year.
          </p>
        </div>
      </section>
      <TemplatesGallery templates={LISTED_TEMPLATE_LIST} />
      <SiteFooter />
    </MarketingShell>
  );
}

import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplatesGallery } from "@/components/marketing/TemplatesGallery";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Browse the Kalash wedding invitation template — Royal Temple, hand-illustrated and animated on scroll.",
};

export default function TemplatesPage() {
  return (
    <MarketingShell>
      <SiteHeader solid />
      <section className="relative overflow-hidden bg-gradient-to-b from-kt-blush to-kt-cream pb-7 pt-11">
        <div className="mkt-wrap relative">
          <p className="mkt-eyebrow">The collection · Royal Temple</p>
          <h1 className="mkt-h2 mt-3 text-[clamp(2.75rem,6vw,4.75rem)]">
            Choose your <span className="font-kt-display italic text-kt-crimson">world.</span>
          </h1>
          <p className="mkt-lead mt-3 !max-w-2xl">
            Our launch template is hand-illustrated, animated on scroll and fully yours to
            personalise. Preview it live with your own names.
          </p>
        </div>
      </section>
      <TemplatesGallery templates={LISTED_TEMPLATE_LIST} />
      <SiteFooter />
    </MarketingShell>
  );
}
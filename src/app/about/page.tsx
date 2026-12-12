import type { Metadata } from "next";
import Image from "next/image";
import { HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Button, Card } from "@/components/ui";
import { brandName, legalEntity, priceInr, proprietorName } from "@/lib/business";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "About",
  description: `${brandName} — premium animated Indian wedding invitation websites by ${proprietorName}.`,
};

export default function AboutPage() {
  return (
    <MarketingShell stickyCta={{ href: "/login?template=royal-temple", label: `Create invite — ₹${priceInr}` }}>
      <SiteHeader solid />

      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-12 sm:py-16 lg:py-20">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="product-eyebrow">About {brandName}</p>
            <h1 className="product-display-section mt-3">
              Ceremonial Indian invitations, crafted for the way families actually share.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--p-muted)]">
              {brandName} builds animated, story-first Indian wedding invitation websites. Couples
              get a shareable site with events, gallery, venue maps, RSVP tracking, and a guest
              photo wall — without a monthly subscription.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/templates" variant="primary" size="md">
                Explore Royal Temple
              </Button>
              <Button href="/contact" variant="secondary" size="md">
                Contact us
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[var(--p-r-lg)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] shadow-[var(--p-shadow-md)]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <Image
                src="/templates/royal-temple/scenes/s4-garden-pavilion-2560w.webp"
                alt="Royal Temple garden pavilion illustration"
                width={1080}
                height={675}
                priority
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="product-container grid items-stretch gap-6 md:grid-cols-3">
          <Card variant="default" padding="lg" className="flex h-full flex-col">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">
              Draft free, pay once
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
              Our standard plan is ₹{priceInr} — GST included. Build and edit everything with
              your family for free, and pay only when you are ready to publish. Site stays live for 1 year.
            </p>
          </Card>

          <Card variant="default" padding="lg">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
              <HeartHandshake className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">
              Direct human support
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
              {brandName} is operated by {legalEntity}. {proprietorName} personally oversees
              support, setup help, payments, and refunds.
            </p>
          </Card>

          <Card variant="default" padding="lg">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">
              Private by default
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
              Your wedding site is unlisted from search engines by default, with no ads, no guest
              app downloads, and clear 7-day refund terms before publishing.
            </p>
          </Card>
        </div>
      </section>

      <SiteFooter />
    </MarketingShell>
  );
}

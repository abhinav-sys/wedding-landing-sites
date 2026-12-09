import type { ReactNode } from "react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export function PolicyPageShell({
  title,
  eyebrow = "Policies",
  subtitle,
  children,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <MarketingShell stickyCta={{ href: "/contact", label: "Contact us" }}>
      <SiteHeader solid />
      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-8 sm:py-10">
        <div className="mx-auto max-w-[680px] px-5">
          <p className="product-eyebrow">{eyebrow}</p>
          <h1 className="product-display-section mt-2">{title}</h1>
          {subtitle ? <p className="mt-2.5 text-base text-[var(--p-muted)]">{subtitle}</p> : null}
        </div>
      </section>
      <main className="mx-auto max-w-[680px] px-5 pb-24 pt-6 sm:pb-14 sm:pt-8">
        <div className="space-y-4 text-base leading-relaxed text-[var(--p-ink-secondary)] [&_a]:font-medium [&_a]:text-[var(--p-accent)] [&_a]:underline [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[var(--p-ink)] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </main>
      <SiteFooter />
    </MarketingShell>
  );
}

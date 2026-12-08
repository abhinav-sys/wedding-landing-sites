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
      <section className="mkt-policy-hero">
        <div className="mkt-wrap">
          <p className="mkt-eyebrow">{eyebrow}</p>
          <h1 className="mkt-h2 mt-3 !text-[clamp(2.5rem,5vw,4.25rem)]">{title}</h1>
          {subtitle ? <p className="mt-3 text-sm text-kt-muted">{subtitle}</p> : null}
        </div>
      </section>
      <main className="mkt-wrap py-8 lg:py-14">
        <div className="mkt-prose">{children}</div>
      </main>
      <SiteFooter />
    </MarketingShell>
  );
}
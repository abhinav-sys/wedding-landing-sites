import type { ReactNode } from "react";
import { StickyMobileCta } from "@/components/marketing/StickyMobileCta";
import { PRICE_INR } from "@/lib/utils";

export function MarketingShell({
  children,
  stickyCta,
  hideStickyCta = false,
}: {
  children: ReactNode;
  stickyCta?: { href: string; label: string };
  hideStickyCta?: boolean;
}) {
  const cta = stickyCta ?? { href: "/login?template=royal-temple", label: `Royal Temple invite — ₹${PRICE_INR}` };

  return (
    <div className={`product-shell ${hideStickyCta ? "" : "pb-24 lg:pb-0"}`}>
      {children}
      {!hideStickyCta && <StickyMobileCta href={cta.href} label={cta.label} />}
    </div>
  );
}

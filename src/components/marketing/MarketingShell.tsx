import type { ReactNode } from "react";
import { StickyMobileCta } from "@/components/marketing/StickyMobileCta";

export function MarketingShell({
  children,
  stickyCta,
  hideStickyCta = false,
}: {
  children: ReactNode;
  stickyCta?: { href: string; label: string };
  hideStickyCta?: boolean;
}) {
  const cta = stickyCta ?? { href: "/login?template=royal-temple", label: "Create invite — ₹999" };

  return (
    <div className={`product-shell ${hideStickyCta ? "" : "pb-24 lg:pb-0"}`}>
      {children}
      {!hideStickyCta && <StickyMobileCta href={cta.href} label={cta.label} />}
    </div>
  );
}

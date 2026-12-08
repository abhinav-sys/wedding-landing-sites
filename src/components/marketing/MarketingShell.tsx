import type { ReactNode } from "react";
import { StickyMobileCta } from "@/components/marketing/StickyMobileCta";

export function MarketingShell({
  children,
  stickyCta,
}: {
  children: ReactNode;
  stickyCta?: { href: string; label: string };
}) {
  const cta = stickyCta ?? { href: "/login", label: "Create invite — ₹999" };

  return (
    <div className="mkt-shell">
      {children}
      <StickyMobileCta href={cta.href} label={cta.label} />
    </div>
  );
}
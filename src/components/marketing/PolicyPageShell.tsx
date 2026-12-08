import type { ReactNode } from "react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export function PolicyPageShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="kalash-shell">
      <SiteHeader solid />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <h1 className="font-display text-4xl tracking-[0.14em] text-gold sm:text-5xl">
          {title}
        </h1>
        <div className="mt-10 space-y-5 font-cormorant text-xl leading-relaxed text-gold-soft/85">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

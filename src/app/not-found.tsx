import Link from "next/link";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export default function NotFound() {
  return (
    <MarketingShell stickyCta={{ href: "/", label: "Back home" }}>
      <SiteHeader solid />
      <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-gradient-to-b from-kt-blush to-kt-cream px-5 py-12 text-center">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          aria-hidden
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Ccircle cx='100' cy='100' r='80' fill='none' stroke='%23B8801A' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: "620px",
            backgroundPosition: "center",
          }}
        />
        <div className="relative max-w-lg">
          <p className="mkt-nf-big" aria-hidden>
            404
          </p>
          <p className="font-kt-display text-2xl text-kt-gold-text">कलश</p>
          <h1 className="mkt-h2 mt-4">
            This path leads nowhere —{" "}
            <span className="font-kt-display italic text-kt-crimson">yet.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-kt-muted">
            The page you&apos;re looking for has moved, or the invite link may be mistyped. Check
            the link from the couple, or start fresh below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className="mkt-btn mkt-btn-primary">
              Back to home
            </Link>
            <Link href="/templates" className="mkt-btn mkt-btn-ghost">
              Browse templates
            </Link>
          </div>
          <p className="mt-6 text-sm text-kt-muted">
            Looking for a wedding? Ask the couple for their kalash.site/w/… link.
          </p>
        </div>
      </section>
    </MarketingShell>
  );
}
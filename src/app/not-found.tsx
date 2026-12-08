import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <MarketingShell stickyCta={{ href: "/", label: "Back home" }}>
      <SiteHeader solid />
      <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[var(--p-bg)] px-5 py-16 text-center">
        <div className="max-w-md">
          <p className="product-eyebrow">404 · Page not found</p>
          <h1 className="product-display-section mt-3">
            This page couldn&apos;t be found.
          </h1>
          <p className="mt-3 text-base text-[var(--p-muted)]">
            The page you&apos;re looking for has moved, or the wedding invite link may be mistyped.
            Check the link from the couple, or start fresh below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/" variant="primary" size="md">
              Back to home
            </Button>
            <Button href="/templates" variant="secondary" size="md">
              View Royal Temple
            </Button>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}

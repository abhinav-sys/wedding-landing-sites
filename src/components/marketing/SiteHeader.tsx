import Link from "next/link";
import { HeaderAuthActions } from "@/components/marketing/HeaderAuthActions";

export function SiteHeader({
  solid = false,
  variant = "marketing",
}: {
  solid?: boolean;
  variant?: "marketing" | "console";
}) {
  void variant;

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition ${
        solid
          ? "border-[var(--p-border)] bg-[var(--p-surface)]/95"
          : "border-[var(--p-border)] bg-[var(--p-bg)]/85"
      }`}
    >
      <div className="product-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--p-accent)] text-sm font-semibold text-white"
            aria-hidden
          >
            K
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[var(--p-ink)]">
            Kalash
          </span>
          <span
            className="hidden h-1.5 w-1.5 rounded-full bg-[var(--p-gold)] sm:inline-block"
            aria-hidden
          />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5" aria-label="Main navigation">
          <Link
            href="/templates"
            className="hidden min-h-[44px] items-center px-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] sm:inline-flex"
          >
            Templates
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden min-h-[44px] items-center px-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] md:inline-flex"
          >
            How it works
          </Link>
          <Link
            href="/#pricing"
            className="hidden min-h-[44px] items-center px-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)] sm:inline-flex"
          >
            Pricing
          </Link>

          <HeaderAuthActions />
        </nav>
      </div>
    </header>
  );
}

import Link from "next/link";
import { whatsAppDigits } from "@/lib/business";
import { whatsappLink } from "@/lib/utils";

export function SiteFooter({ variant = "marketing" }: { variant?: "marketing" | "console" }) {
  void variant;
  const wa = whatsAppDigits();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-ink)]">
      <div className="product-container py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--p-accent)] text-sm font-semibold text-white"
                aria-hidden
              >
                K
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight text-[var(--p-ink)]">
                Kalash
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--p-muted)]">
              Illustrated, scroll-animated Indian wedding invitation websites — built for families
              who want ceremony, clarity, and effortless RSVP tracking.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--p-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--p-gold)]" aria-hidden />
              Crafted in India · From ₹299 — GST included · 1 year live
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--p-ink)]">
              Product
            </p>
            <ul className="mt-2 space-y-0.5 text-sm text-[var(--p-muted)]">
              <li>
                <Link href="/templates" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Royal Temple template
                </Link>
              </li>
              <li>
                <Link href="/demo/royal-temple" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Live demo
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/login" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--p-ink)]">
              Company &amp; Support
            </p>
            <ul className="mt-2 space-y-0.5 text-sm text-[var(--p-muted)]">
              <li>
                <Link href="/about" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/refunds" className="inline-flex min-h-[44px] items-center hover:text-[var(--p-ink)]">
                  Refunds
                </Link>
              </li>
              <li>
                <a
                  href={whatsappLink(wa, "Hi Kalash! I want a wedding invitation site.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-medium text-[var(--p-accent)] hover:underline"
                >
                  WhatsApp support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--p-border)] pt-6 text-xs text-[var(--p-subtle)] sm:flex-row">
          <p>© {year} Kalash. Made with care in India.</p>
          <p>Private by default · No ads, no guest app required.</p>
        </div>
      </div>
    </footer>
  );
}

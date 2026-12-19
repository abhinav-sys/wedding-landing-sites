import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Button, Card } from "@/components/ui";
import {
  addressLine,
  brandName,
  supportEmail,
  supportPhoneDisplay,
  whatsAppDigits,
} from "@/lib/business";
import { whatsappLink } from "@/lib/utils";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Contact",
  description: `Reach ${brandName} on WhatsApp or email. We usually reply within 24 hours.`,
};

export default function ContactPage() {
  const wa = whatsAppDigits();
  const email = supportEmail();
  const waHref = whatsappLink(wa, `Hi ${brandName}! I have a question.`);

  return (
    <MarketingShell stickyCta={{ href: waHref, label: "Chat on WhatsApp" }}>
      <SiteHeader solid />

      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-12 sm:py-16 lg:py-20">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="product-eyebrow">Support</p>
            <h1 className="product-display-section mt-3">
              Real help for your wedding week.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--p-muted)]">
              Need help cropping photos, formatting Hindi names, or going live before your
              ceremony? Reach us directly on WhatsApp for the fastest response.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={waHref} external variant="primary" size="md">
                <MessageCircle className="h-4 w-4" aria-hidden />
                Chat on WhatsApp
              </Button>
              <Button href="/demo/royal-temple" variant="secondary" size="md">
                Preview Royal Temple
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-[var(--p-r-lg)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] shadow-[var(--p-shadow-md)]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <Image
                src="/templates/royal-temple/scenes/s6-lotus-pond-2560w.webp"
                alt="Royal Temple lotus pond illustration"
                width={1080}
                height={675}
                priority
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="product-container grid gap-6 md:grid-cols-3">
          <Card variant="default" padding="lg" className="flex flex-col justify-between">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                <MessageCircle className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">WhatsApp &amp; Phone</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
                Fastest way to reach {brandName} for setup help, payment confirmation, or urgent
                edits: <span className="font-semibold text-[var(--p-ink)]">{supportPhoneDisplay}</span>.
              </p>
            </div>
            <div className="mt-5">
              <Button href={waHref} external variant="secondary" size="sm">
                Message on WhatsApp
              </Button>
            </div>
          </Card>

          <Card variant="default" padding="lg" className="flex flex-col justify-between">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                <Mail className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">Email</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
                {email
                  ? "Send receipts, refund requests, or detailed feedback anytime."
                  : "Email support is optional — please use WhatsApp for the most reliable reply."}
              </p>
            </div>
            {email && (
              <div className="mt-5">
                <a
                  href={`mailto:${email}`}
                  className="text-sm font-medium text-[var(--p-accent)] hover:underline"
                >
                  {email}
                </a>
              </div>
            )}
          </Card>

          <Card variant="default" padding="lg" className="flex flex-col justify-between">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                <Clock className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">Hours &amp; Location</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">
                Replies within 24 hours on working days (IST).
              </p>
            </div>
            <p className="mt-5 inline-flex items-start gap-1.5 text-xs text-[var(--p-muted)]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--p-accent)]" aria-hidden />
              <span>{addressLine}</span>
            </p>
          </Card>
        </div>
      </section>

      <SiteFooter />
    </MarketingShell>
  );
}

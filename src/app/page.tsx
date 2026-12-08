import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Languages,
  MapPin,
  MessageCircle,
  Music,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { RoyalTemplePhonePreview } from "@/components/marketing/RoyalTemplePhonePreview";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Badge, Button, Card } from "@/components/ui";
import { recordReferralClick } from "@/lib/store";
import { PRICE_INR, whatsappLink } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    title: "Preview Royal Temple live",
    body: "Explore our hand-illustrated, scroll-animated invitation world on mobile and desktop before you sign up.",
  },
  {
    step: "02",
    title: "Add your story & events",
    body: "Fill in your names, Haldi, Sangeet, Pheras, venue maps, family hosts, and photos — watch it update live.",
  },
  {
    step: "03",
    title: "Publish & share on WhatsApp",
    body: `Pay ₹${PRICE_INR} once to unlock your custom link, send personalised guest invites, and track every RSVP.`,
  },
];

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Personalised WhatsApp links",
    body: "Greet every household by name (“Dear Sharma family”) with a unique link and preview card.",
    preview: "kalash.site/w/vihaan-ananya?to=Sharma+Family",
  },
  {
    icon: CalendarCheck,
    title: "Event-wise RSVP tracking",
    body: "Know exact headcounts for Haldi, Mehendi, Sangeet, Pheras, and Reception — plus dietary preferences.",
    preview: "Haldi · 142 confirmed  |  Pheras · 218 confirmed",
  },
  {
    icon: Languages,
    title: "Bilingual Hindi & English",
    body: "Guests can switch between English and हिन्दी effortlessly, with authentic Devanagari typography.",
    preview: "EN  /  हिन्दी  ·  Instant toggle",
  },
  {
    icon: Music,
    title: "Shehnai & ambient audio",
    body: "Optional gentle instrumental music with a respectful, one-tap mute control for guests.",
    preview: "♫ Shehnai Dawn · Tap to play",
  },
  {
    icon: MapPin,
    title: "Interactive venue maps",
    body: "One-tap Google Maps directions, airport & station distances, and parking notes for outstation guests.",
    preview: "Amer Heritage Haveli · Open in Maps",
  },
  {
    icon: UserCheck,
    title: "Guest photo wall & blessings",
    body: "Collect warm wishes and candid photos from friends and family in one moderated gallery.",
    preview: "28 blessings · 14 guest photos",
  },
];

const PRICING_INCLUDED = [
  "Full Royal Temple animated invitation",
  "Unlimited guests & personal WhatsApp links",
  "Event-wise RSVP dashboard & CSV export",
  "Bilingual Hindi & English support",
  "Custom URL slug + print-ready QR code",
  "12 months hosting · Zero hidden fees",
];

const FAQS = [
  {
    q: "Can I design and preview my invite before paying?",
    a: `Yes. You can sign in, customise every section, and preview your invitation for free. You only pay ₹${PRICE_INR} once when you are ready to publish and remove the preview watermark.`,
  },
  {
    q: "Do guests need to download an app to RSVP?",
    a: "No. Your invite opens instantly in WhatsApp's built-in browser, Safari, or Chrome on any phone.",
  },
  {
    q: "Can we include Hindi text and blessings?",
    a: "Yes. Royal Temple supports both English and Hindi (Devanagari) with a built-in language toggle for guests.",
  },
  {
    q: "What if we need help setting up photos or events?",
    a: "Message us directly on WhatsApp. Our team helps with copy, photo cropping, and getting your link live on time.",
  },
];

const SHOWCASE_SCENES = [
  {
    src: "/templates/royal-temple/scenes/s1-sky-m-1080w.webp",
    title: "Dawn Temple",
    caption: "Hanging bells & floral torans",
  },
  {
    src: "/templates/royal-temple/scenes/s2-approach-m-1080w.webp",
    title: "The Approach",
    caption: "Parallax courtyard walk",
  },
  {
    src: "/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp",
    title: "Garden Pavilion",
    caption: "Peacock & marigold vistas",
  },
  {
    src: "/templates/royal-temple/scenes/s5-courtyard-m-1080w.webp",
    title: "Sacred Mandap",
    caption: "Velvet drapes & ceremony",
  },
  {
    src: "/templates/royal-temple/scenes/s6-lotus-pond-m-1080w.webp",
    title: "Lotus Pond",
    caption: "Evening celebration & RSVP",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  if (params.ref) await recordReferralClick(params.ref, "/");
  const wa = process.env.NEXT_PUBLIC_WHATSAPP || "919999999999";
  const waHref = whatsappLink(wa, "Namaste Kalash! I'd like a wedding invitation website.");

  return (
    <MarketingShell>
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--p-border)] bg-[var(--p-bg)] py-12 sm:py-16 lg:py-24">
        <div className="product-container grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="max-w-xl">
            <Badge tone="gold" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Royal Temple Edition · ₹{PRICE_INR} one-time
            </Badge>

            <h1 className="product-display-hero">
              An Indian wedding invite your guests actually remember.
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-[var(--p-muted)]">
              Hand-illustrated scenes that unfold as your guests scroll — paired with personalised
              WhatsApp links, bilingual Hindi &amp; English support, and effortless RSVP tracking.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/login?template=royal-temple" variant="primary" size="lg">
                Create your invite — ₹{PRICE_INR}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/demo/royal-temple" variant="secondary" size="lg">
                Preview live demo
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--p-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
                Free to build &amp; preview
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
                Live in 10 minutes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
                No guest app needed
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <RoyalTemplePhonePreview />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-16 sm:py-24">
        <div className="product-container">
          <div className="max-w-2xl">
            <p className="product-eyebrow">How it works</p>
            <h2 className="product-display-section mt-3">
              From blank draft to WhatsApp-ready in three steps.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <Card key={item.step} variant="subtle" padding="lg" className="relative">
                <span className="text-xs font-semibold tracking-wider text-[var(--p-accent)]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-[var(--p-ink)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid with UI previews */}
      <section className="border-b border-[var(--p-border)] bg-[var(--p-bg)] py-16 sm:py-24">
        <div className="product-container">
          <div className="max-w-2xl">
            <p className="product-eyebrow">Built for Indian weddings</p>
            <h2 className="product-display-section mt-3">
              Every detail guests ask for, in one calm link.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} variant="default" padding="md" className="flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">{feat.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--p-muted)]">
                    {feat.body}
                  </p>
                  <div className="mt-4 rounded-[10px] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-3 py-2 font-mono text-[11px] text-[var(--p-ink-secondary)]">
                    {feat.preview}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Invite Showcase */}
      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-16 sm:py-24">
        <div className="product-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="product-eyebrow">Inside Royal Temple</p>
              <h2 className="product-display-section mt-3">
                Five illustrated chapters that move with your scroll.
              </h2>
            </div>
            <Button href="/templates" variant="secondary" size="md">
              Explore template details
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {SHOWCASE_SCENES.map((scene) => (
              <Link
                key={scene.src}
                href="/demo/royal-temple"
                className="group overflow-hidden rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] shadow-[var(--p-shadow-xs)] transition hover:-translate-y-0.5 hover:shadow-[var(--p-shadow-md)]"
              >
                <div className="aspect-[9/14] w-full overflow-hidden bg-[#F4EFE6]">
                  <Image
                    src={scene.src}
                    alt={`${scene.title} — ${scene.caption}`}
                    width={360}
                    height={560}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-[var(--p-ink)]">{scene.title}</p>
                  <p className="text-xs text-[var(--p-muted)]">{scene.caption}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-b border-[var(--p-border)] bg-[var(--p-bg)] py-16 sm:py-24">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="product-eyebrow">Simple pricing</p>
            <h2 className="product-display-section mt-3">
              One celebration, one price.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--p-muted)]">
              Build your entire wedding website and share drafts with family for free. Pay once
              when you are ready to go live.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-[var(--p-muted)]">
              <ShieldCheck className="h-5 w-5 text-[var(--p-accent)]" aria-hidden />
              <span>UPI, cards &amp; netbanking supported · 7-day refund before publish</span>
            </div>
          </div>

          <Card variant="elevated" padding="lg" className="border-[var(--p-border-strong)]">
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--p-border)] pb-6">
              <div>
                <Badge tone="accent">Royal Temple</Badge>
                <h3 className="mt-3 text-2xl font-semibold text-[var(--p-ink)]">
                  Complete Wedding Site
                </h3>
              </div>
              <div className="text-right">
                <p className="font-serif text-4xl font-semibold text-[var(--p-ink)]">
                  ₹{PRICE_INR}
                </p>
                <p className="text-xs text-[var(--p-muted)]">one-time</p>
              </div>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {PRICING_INCLUDED.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-[var(--p-ink-secondary)]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--p-accent)]" aria-hidden />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/login?template=royal-temple" variant="primary" size="lg" className="flex-1">
                Start building for free
              </Button>
              <Button href="/demo/royal-temple" variant="secondary" size="lg">
                Live demo
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* FAQ + Trust */}
      <section className="bg-[var(--p-surface)] py-16 sm:py-24">
        <div className="product-container">
          <div className="max-w-2xl">
            <p className="product-eyebrow">Questions</p>
            <h2 className="product-display-section mt-3">Frequently asked</h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {FAQS.map((item) => (
              <Card key={item.q} variant="subtle" padding="md">
                <h3 className="text-base font-semibold text-[var(--p-ink)]">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--p-muted)]">{item.a}</p>
              </Card>
            ))}
          </div>

          {/* Trust bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[var(--p-r-lg)] border border-[var(--p-border)] bg-[var(--p-bg)] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-base font-semibold text-[var(--p-ink)]">
                Have questions before your wedding week?
              </p>
              <p className="mt-1 text-sm text-[var(--p-muted)]">
                Made in India · Secure checkout · Real human support on WhatsApp.
              </p>
            </div>
            <Button href={waHref} external variant="secondary" size="md">
              <MessageCircle className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
              Chat on WhatsApp
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </MarketingShell>
  );
}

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
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { FeatureMockup, type FeatureKind } from "@/components/marketing/FeatureMockups";
import { LandingReveal } from "@/components/marketing/LandingReveal";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { RoyalTemplePhonePreview } from "@/components/marketing/RoyalTemplePhonePreview";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Badge, Button, Card } from "@/components/ui";
import { templatePriceInr } from "@/lib/pricing";
import { STARTING_PRICE_INR, whatsappLink } from "@/lib/utils";

export const dynamic = "force-static";
export const revalidate = 60;

const STEPS = [
  {
    step: "01",
    title: "Preview a template live",
    body: "Explore hand-illustrated invitation worlds — Royal Temple, Peacock Garden, and more — before you sign up.",
  },
  {
    step: "02",
    title: "Add your story & events",
    body: "Fill in your names, Haldi, Sangeet, Pheras, venue maps, family hosts, and photos — watch it update live.",
  },
  {
    step: "03",
    title: "Publish & share on WhatsApp",
    body: `Build and edit for free. Pay from ₹${STARTING_PRICE_INR} (GST included) once to publish your link and track every RSVP.`,
  },
];

const FEATURES: Array<{
  kind: FeatureKind;
  icon: typeof MessageCircle;
  title: string;
  body: string;
}> = [
  {
    kind: "whatsapp",
    icon: MessageCircle,
    title: "Personalised WhatsApp links",
    body: "Greet every household by name (“Dear Sharma family”) with a unique link and preview card.",
  },
  {
    kind: "rsvp",
    icon: CalendarCheck,
    title: "Event-wise RSVP tracking",
    body: "Know exact headcounts for Haldi, Mehendi, Sangeet, Pheras, and Reception — plus dietary preferences.",
  },
  {
    kind: "bilingual",
    icon: Languages,
    title: "Bilingual Hindi & English",
    body: "Guests can switch between English and हिन्दी effortlessly, with authentic Devanagari typography.",
  },
  {
    kind: "music",
    icon: Music,
    title: "Shehnai & ambient audio",
    body: "Optional gentle instrumental music with a respectful, one-tap mute control for guests.",
  },
  {
    kind: "maps",
    icon: MapPin,
    title: "Interactive venue maps",
    body: "One-tap Google Maps directions, airport & station distances, and parking notes for outstation guests.",
  },
  {
    kind: "wall",
    icon: UserCheck,
    title: "Guest photo wall & blessings",
    body: "Collect warm wishes and candid photos from friends and family in one moderated gallery.",
  },
];

const PRICING_INCLUDED = [
  "Full animated invitation (any listed template)",
  "Unlimited guests & personal WhatsApp links",
  "Event-wise RSVP dashboard & CSV export",
  "Bilingual Hindi & English support",
  "Custom URL slug + print-ready QR code",
  "Site stays live for 1 year · GST included",
];

const FAQS = [
  {
    q: "Can I design and preview my invite before paying?",
    a: `Yes. Build and edit your invitation and preview it with family for free. You only pay when you publish, from ₹${STARTING_PRICE_INR} (GST included) depending on the design — and your site stays live for 1 year.`,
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

export default async function HomePage() {
  const royalPrice = await templatePriceInr("royal-temple");
  const wa = process.env.NEXT_PUBLIC_WHATSAPP || "919999999999";
  const waHref = whatsappLink(wa, "Namaste Kalash! I'd like a wedding invitation website.");

  return (
    <MarketingShell>
      <LandingReveal />
      <SiteHeader />

      <main>
      {/* Hero: 2-column with large ~560px phone mockup + tilted secondary phone */}
      <section className="relative overflow-hidden border-b border-[var(--p-border)] bg-[var(--p-bg)] py-10 sm:py-14 lg:py-16">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="max-w-xl">
              <Badge tone="gold" className="mb-4">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Royal Temple Edition · ₹{royalPrice} — GST included
              </Badge>

            <h1 className="product-display-hero">
              An Indian wedding invite your guests actually remember.
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-[var(--p-muted)]">
              Hand-illustrated scenes that unfold as your guests scroll — paired with personalised
              WhatsApp links, bilingual Hindi &amp; English support, and effortless RSVP tracking.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button href="/login?template=royal-temple" variant="primary" size="lg">
                Create your invite — ₹{royalPrice}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/demo/royal-temple" variant="secondary" size="lg">
                Preview live demo
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--p-muted)]">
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
      <section id="how-it-works" className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-14 sm:py-20">
        <div className="product-container">
          <div className="max-w-2xl" data-reveal>
            <p className="product-eyebrow">How it works</p>
            <h2 className="product-display-section mt-3">
              From blank draft to WhatsApp-ready in three steps.
            </h2>
          </div>

          <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <Card key={item.step} variant="subtle" padding="lg" className="relative flex h-full flex-col" data-reveal>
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

      {/* Feature Grid with real UI crops */}
      <section className="border-b border-[var(--p-border)] bg-[var(--p-bg)] py-14 sm:py-20">
        <div className="product-container">
          <div className="max-w-2xl" data-reveal>
            <p className="product-eyebrow">Built for Indian weddings</p>
            <h2 className="product-display-section mt-3">
              Every detail guests ask for, in one calm link.
            </h2>
          </div>

          <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card
                  key={feat.title}
                  variant="default"
                  padding="md"
                  className="flex h-full flex-col justify-between"
                  data-reveal
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                      <Icon className="h-5 w-5" aria-hidden />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[var(--p-ink)]">{feat.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--p-muted)]">
                      {feat.body}
                    </p>
                  </div>
                  <FeatureMockup kind={feat.kind} />
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-width dark maroon editorial band */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B1418] via-[#4A0E1E] to-[#631822] py-14 text-white sm:py-20">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F2C45A]">
              Crafted for families
            </p>
            <blockquote className="mt-4 font-serif text-2xl font-medium leading-snug text-white sm:text-4xl">
              &ldquo;Felt like opening a real ceremonial invitation — not a generic form dressed up
              as a wedding website.&rdquo;
            </blockquote>
            <p className="mt-4 text-sm text-white/80">
              Sample preview quote · Designed for multi-day Indian celebrations with Kalash
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                href="/login?template=royal-temple"
                variant="secondary"
                size="lg"
                className="!border-white/20 !bg-[#F2C45A] !text-[#1C1917] hover:!bg-[#f6cf6b]"
              >
                Create your invite — ₹{royalPrice}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button
                href="/demo/royal-temple"
                variant="ghost"
                size="lg"
                className="!border !border-white/30 !text-white hover:!bg-white/10"
              >
                Explore live demo
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[var(--p-r-lg)] border border-white/15 shadow-[var(--p-shadow-lg)]" data-reveal>
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#1C1917]">
              <Image
                src="/templates/royal-temple/scenes/s5-courtyard-m-1080w.avif"
                alt="Royal Temple sacred mandap courtyard scene"
                width={1080}
                height={675}
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Invite Showcase */}
      <section className="border-b border-[var(--p-border)] bg-[var(--p-surface)] py-14 sm:py-20">
        <div className="product-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-reveal>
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
                data-reveal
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
      <section id="pricing" className="border-b border-[var(--p-border)] bg-[var(--p-bg)] py-14 sm:py-20">
        <div className="product-container grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div data-reveal>
            <p className="product-eyebrow">Simple pricing</p>
            <h2 className="product-display-section mt-3">
              One payment per celebration.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--p-muted)]">
              Build and edit your entire wedding website for free. Pay only to publish — site stays live for 1 year.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-[var(--p-muted)]">
              <ShieldCheck className="h-5 w-5 text-[var(--p-accent)]" aria-hidden />
              <span>Pay ₹{royalPrice} by UPI · GST included · live within a few hours</span>
            </div>
          </div>

          <Card variant="elevated" padding="lg" className="border-[var(--p-border-strong)]" data-reveal>
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--p-border)] pb-6">
              <div>
                <Badge tone="accent">Royal Temple</Badge>
                <h3 className="mt-3 text-2xl font-semibold text-[var(--p-ink)]">
                  Complete Wedding Site
                </h3>
              </div>
              <div className="text-right">
                <p className="font-serif text-4xl font-semibold text-[var(--p-ink)]">
                  ₹{royalPrice}
                </p>
                <p className="text-xs text-[var(--p-muted)]">GST included · 1 year live</p>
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

      {/* FAQ Accordion + Trust */}
      <section className="bg-[var(--p-surface)] py-14 sm:py-20">
        <div className="product-container">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div data-reveal>
              <p className="product-eyebrow">Questions</p>
              <h2 className="product-display-section mt-3">Frequently asked</h2>
              <p className="mt-3 text-base text-[var(--p-muted)]">
                Everything families ask before creating their wedding invitation.
              </p>
            </div>

            <div data-reveal>
              <FaqAccordion items={FAQS} />
            </div>
          </div>

          {/* Trust bar */}
          <div
            data-reveal
            className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[var(--p-r-lg)] border border-[var(--p-border)] bg-[var(--p-bg)] p-6 sm:flex-row sm:items-center sm:p-8"
          >
            <div>
              <p className="text-base font-semibold text-[var(--p-ink)]">
                Have questions before your wedding week?
              </p>
              <p className="mt-1 text-sm text-[var(--p-muted)]">
                Made in India · Pay ₹{royalPrice} by UPI (GST included) · Real human support on WhatsApp.
              </p>
            </div>
            <Button href={waHref} external variant="secondary" size="md">
              <MessageCircle className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
              Chat on WhatsApp
            </Button>
          </div>
        </div>
      </section>
      </main>

      <SiteFooter />
    </MarketingShell>
  );
}

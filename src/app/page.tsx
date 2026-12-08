import Link from "next/link";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { RoyalTemplePhonePreview } from "@/components/marketing/RoyalTemplePhonePreview";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import { recordReferralClick } from "@/lib/store";
import { PRICE_INR, whatsappLink } from "@/lib/utils";

const STEPS = [
  {
    n: "i.",
    title: "Pick a template",
    body: "Royal Temple is our art-directed launch world — hand-illustrated scenes that scroll like a film. Preview it live with your names.",
  },
  {
    n: "ii.",
    title: "Add your story",
    body: "Names, events, venues, family, photos and music. Watch your invite update as you type in the editor.",
  },
  {
    n: "iii.",
    title: "Share & track",
    body: `Pay ₹${PRICE_INR} once, publish, send personal WhatsApp links, and watch RSVPs arrive.`,
  },
];

const FEATURES = [
  {
    title: "Personal WhatsApp links",
    body: "“Dear Sharma family” — every guest gets their own link when you share.",
  },
  {
    title: "RSVP per event",
    body: "Haldi, sangeet, pheras — headcounts broken down by event.",
  },
  {
    title: "Views & insights",
    body: "See who opened your invite and who still owes an RSVP.",
  },
  {
    title: "QR for print cards",
    body: "Pair the website with your printed invitation card.",
  },
  {
    title: "Hindi + English",
    body: "Bilingual names, blessings and event titles in one site.",
  },
  {
    title: "Private by default",
    body: "Hidden from search engines unless you choose otherwise.",
  },
];

const FAQS = [
  {
    q: "Can I try before I pay?",
    a: "Yes. Pick Royal Temple and fill everything in for free. You pay ₹999 only when you publish.",
  },
  {
    q: "Can guests RSVP without an app?",
    a: "Yes — the invitation is mobile-first. RSVP works in WhatsApp browsers too.",
  },
  {
    q: "Do you support Hindi?",
    a: "Royal Temple is Hindi/English friendly. Mix languages in names, events, and story copy.",
  },
  {
    q: "What if I need help?",
    a: "Message us on WhatsApp. We help with copy, photos, and go-live for Indian wedding timelines.",
  },
  {
    q: "What is your refund policy?",
    a: "See our refunds page — including the 7-day window if you have not published yet.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "We shared the link in the family WhatsApp group and everyone understood the schedule instantly.",
    name: "Meera & Kabir",
    place: "Jaipur",
  },
  {
    quote: "Felt like a real invitation — not a Google Form dressed up as a website.",
    name: "Simran family",
    place: "Chandigarh",
  },
  {
    quote: "From template pick to published site before our mehndi night.",
    name: "Ananya's brother",
    place: "Bengaluru",
  },
];

const SHOWCASE_SCENES = [
  { src: "/templates/royal-temple/scenes/s1-sky-m-1080w.avif", label: "Royal Temple" },
  { src: "/templates/royal-temple/scenes/s2-approach-m-1080w.avif", label: "Royal Temple" },
  { src: "/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.avif", label: "Royal Temple" },
  { src: "/templates/royal-temple/scenes/s5-courtyard-m-1080w.avif", label: "Royal Temple" },
  { src: "/templates/royal-temple/scenes/s6-lotus-pond-m-1080w.avif", label: "Royal Temple" },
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
  const showcase = LISTED_TEMPLATE_LIST[0];

  return (
    <MarketingShell>
      <SiteHeader />

      <section className="mkt-hero mkt-jaali">
        <div className="mkt-wrap grid items-center gap-10 pb-16 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-28 lg:pt-24">
          <div>
            <p className="mkt-eyebrow mkt-eyebrow--light">Animated wedding websites · Made in India</p>
            <h1 className="mkt-h1 mt-4">
              Your invitation,
              <br />
              as grand as <em className="font-medium not-italic text-kt-gold-light">the wedding.</em>
            </h1>
            <p className="mt-5 max-w-lg text-base text-[rgba(255,242,214,0.82)] lg:text-lg">
              Cinematic, scroll-animated invites with RSVPs, events, maps and personalised
              WhatsApp links for every guest. Ready in minutes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className="mkt-btn mkt-btn-gold">
                Create your invite — ₹{PRICE_INR}
              </Link>
              <Link href="/demo/royal-temple" className="mkt-btn mkt-btn-ghost mkt-btn-ghost--light">
                See a live invite
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-6 text-[13px] text-[rgba(255,242,214,0.75)]">
              <div>
                <span className="block font-kt-display text-[1.35rem] font-semibold text-kt-gold-light">
                  1
                </span>
                art-directed template
              </div>
              <div>
                <span className="block font-kt-display text-[1.35rem] font-semibold text-kt-gold-light">
                  10 min
                </span>
                to publish
              </div>
              <div>
                <span className="block font-kt-display text-[1.35rem] font-semibold text-kt-gold-light">
                  ∞
                </span>
                guests & RSVPs
              </div>
            </div>
          </div>
          <RoyalTemplePhonePreview />
        </div>
      </section>

      <section className="mkt-section">
        <div className="mkt-wrap text-center">
          <p className="mkt-eyebrow">How it works</p>
          <h2 className="mkt-h2 mt-3">Three steps. No designer needed.</h2>
          <div className="mt-10 grid gap-4 text-left lg:mt-14 lg:grid-cols-3 lg:gap-6">
            {STEPS.map((step) => (
              <div key={step.title} className="mkt-card p-6 lg:p-8">
                <p className="font-kt-display text-5xl italic text-kt-gold">{step.n}</p>
                <h3 className="mkt-h3 mt-2">{step.title}</h3>
                <p className="mt-2 text-sm text-kt-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mkt-section bg-kt-parchment">
        <div className="mkt-wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mkt-eyebrow">The collection</p>
              <h2 className="mkt-h2 mt-3">Worlds, not templates.</h2>
            </div>
            {showcase ? (
              <Link href="/demo/royal-temple" className="mkt-btn mkt-btn-ghost !h-9 !text-xs">
                Preview Royal Temple →
              </Link>
            ) : null}
          </div>
          <div className="mt-8 grid auto-cols-[62%] grid-flow-col gap-3.5 overflow-x-auto pb-4 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible">
            {SHOWCASE_SCENES.map((scene) => (
              <Link
                key={scene.src}
                href="/demo/royal-temple"
                className="mkt-card overflow-hidden border-[rgba(184,128,26,0.3)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={scene.src} alt="" className="aspect-[9/12] w-full object-cover" />
                <div className="flex items-center justify-between px-3.5 py-3">
                  <span className="font-kt-display text-lg font-semibold text-kt-maroon-deep">
                    {scene.label}
                  </span>
                  <span className="text-xs text-kt-muted">Hindu</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mkt-section">
        <div className="mkt-wrap text-center">
          <p className="mkt-eyebrow">Everything included</p>
          <h2 className="mkt-h2 mt-3">Built for Indian weddings.</h2>
          <div className="mt-9 grid grid-cols-2 gap-3 text-left lg:mt-12 lg:grid-cols-3 lg:gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="mkt-card p-4 lg:p-5">
                <div className="mb-3 flex h-[2.625rem] w-[2.625rem] items-center justify-center rounded-[14px] bg-gradient-to-b from-kt-blush to-kt-peach text-kt-maroon">
                  ✦
                </div>
                <h4 className="font-kt-display text-xl font-semibold leading-tight text-kt-maroon-deep">
                  {f.title}
                </h4>
                <p className="mt-1.5 text-[13px] text-kt-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="mkt-section bg-gradient-to-b from-kt-blush to-kt-cream"
      >
        <div className="mkt-wrap text-center">
          <p className="mkt-eyebrow">Pricing</p>
          <h2 className="mkt-h2 mt-3">One price. Everything.</h2>
          <div className="mkt-card relative mx-auto mt-10 max-w-lg border-[1.5px] border-kt-gold bg-gradient-to-b from-[#fff9ee] to-[#fff3dc] p-8 text-center shadow-kt-lift">
            <p className="mkt-eyebrow">Per wedding · one-time</p>
            <p className="font-kt-display text-[5.25rem] font-semibold leading-none text-kt-maroon-deep">
              ₹{PRICE_INR}
            </p>
            <p className="text-sm text-kt-muted">One-time payment · no subscription</p>
            <ul className="mt-6 grid gap-2.5 text-left text-[14.5px] text-kt-ink lg:grid-cols-2">
              {[
                "Royal Temple template + updates",
                "Unlimited guests & RSVPs",
                "Personal WhatsApp links",
                "Events, maps & travel",
                "Photo gallery & music",
                "QR code + insights",
                "Hindi + English",
                "7-day refund if not published",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-[#2f6b2a]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/login" className="mkt-btn mkt-btn-primary mt-6 w-full">
              Start free — pay when you publish
            </Link>
            <p className="mt-2.5 text-xs text-kt-muted">
              Design everything free. Pay only to go live.
            </p>
          </div>
        </div>
      </section>

      <section className="mkt-section">
        <div className="mkt-wrap text-center">
          <p className="mkt-eyebrow">Love notes</p>
          <h2 className="mkt-h2 mt-3">From our couples</h2>
          <div className="mt-9 grid gap-4 text-left lg:grid-cols-3 lg:gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.name} className="mkt-card p-6">
                <span className="inline-block rounded-md border border-dashed border-[rgba(107,74,69,0.5)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-kt-muted">
                  SAMPLE
                </span>
                <p className="mt-3 font-kt-display text-xl italic leading-snug text-kt-maroon-deep">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-4 text-sm text-kt-muted">
                  <span className="font-semibold text-kt-ink">{t.name}</span>
                  <div>{t.place} · Royal Temple</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="mkt-section pt-6">
        <div className="mkt-wrap max-w-[54rem]">
          <div className="text-center">
            <p className="mkt-eyebrow">FAQ</p>
            <h2 className="mkt-h2 mt-3">Questions, answered</h2>
          </div>
          <div className="mt-6 border-t border-[rgba(184,128,26,0.32)]">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group border-b border-[rgba(184,128,26,0.32)] py-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between font-kt-display text-xl font-semibold text-kt-maroon-deep marker:content-none">
                  {item.q}
                  <span className="text-2xl text-kt-gold group-open:hidden">+</span>
                  <span className="hidden text-2xl text-kt-gold group-open:inline">–</span>
                </summary>
                <p className="mt-2 text-sm text-kt-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-24">
        <div className="mkt-wrap">
          <div className="mkt-cta-band">
            <h2 className="mkt-h2 relative !text-kt-maroon-deep">Begin with a blessing.</h2>
            <p className="relative mx-auto mt-2 max-w-md text-kt-maroon-deep">
              Design free in minutes. Publish when it feels perfect.
            </p>
            <Link href="/login" className="mkt-btn mkt-btn-primary relative mt-5">
              Create your invite
            </Link>
            <p className="relative mt-6 text-sm">
              <a href={waHref} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                Or chat on WhatsApp
              </a>{" "}
              — we help with copy and go-live.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </MarketingShell>
  );
}
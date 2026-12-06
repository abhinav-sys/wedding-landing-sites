import Link from "next/link";
import { HeroComposition } from "@/components/marketing/HeroComposition";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplatePreviewArt } from "@/components/marketing/TemplatePreviewArt";
import { TEMPLATE_LIST } from "@/lib/demo-data";
import { recordReferralClick } from "@/lib/store";
import { PRICE_INR, whatsappLink } from "@/lib/utils";

const FEATURES = [
  {
    title: "Ceremony-ready templates",
    body: "Temple, peacock, palace, Kerala, floral, Anand Karaj, lotus pond, and Mughal marble — each with its own colour story.",
  },
  {
    title: "Live editor + preview",
    body: "Change names, events, story, and gallery and see the invitation update instantly.",
  },
  {
    title: "RSVP that families use",
    body: "Guests confirm on phone. You export CSV, share WhatsApp, and host without chaos.",
  },
  {
    title: "Publish in a day",
    body: "Pay ₹999, get a beautiful shareable link — no designer queue, no PDF stress.",
  },
];

const FAQS = [
  {
    q: "Is ₹999 a one-time fee?",
    a: "Yes. Standard plan is a one-time payment per wedding site. Premium adds extra polish and priority support.",
  },
  {
    q: "Can guests RSVP on mobile?",
    a: "Yes — the invitation is mobile-first. RSVP works in WhatsApp browsers too.",
  },
  {
    q: "Do you support Hindi?",
    a: "Templates are Hindi/English friendly. You can mix languages in names, events, and story copy.",
  },
  {
    q: "What if I need help?",
    a: "Message us on WhatsApp. We help with copy, photos, and go-live for Indian wedding timelines.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "We shared the link in the family WhatsApp group and everyone understood the schedule instantly.",
    name: "Meera & Kabir",
    note: "SAMPLE",
  },
  {
    quote:
      "Felt like a real invitation — not a Google Form dressed up as a website.",
    name: "Simran family",
    note: "SAMPLE",
  },
  {
    quote: "From template pick to published site before our mehndi night.",
    name: "Ananya’s brother",
    note: "SAMPLE",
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
  const waHref = whatsappLink(
    wa,
    "Namaste Kalash! I’d like a wedding invitation website.",
  );

  return (
    <div className="kalash-shell">
      <SiteHeader />

      {/* Hero — brand first, one composition */}
      <section className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-5 pb-20 pt-10 sm:px-8 sm:pb-28">
        <div className="pointer-events-none absolute -right-10 top-10 h-72 w-72 animate-floaty rounded-full bg-gold/10 blur-3xl sm:h-96 sm:w-96" />
        <div className="pointer-events-none absolute bottom-20 left-0 h-56 w-56 rounded-full bg-forest-soft/40 blur-3xl" />

        <div className="relative z-10 max-w-xl">
          <p className="section-label animate-fade-up">Indian wedding invitations</p>
          <h1 className="animate-fade-up font-display text-5xl leading-[1.05] tracking-[0.12em] text-gold sm:text-7xl md:text-8xl">
            KALASH
          </h1>
          <p
            className="animate-fade-up brand-script mt-2 text-5xl text-gold-soft sm:text-7xl"
            style={{ animationDelay: "120ms" }}
          >
            कलश
          </p>
          <p
            className="animate-fade-up mt-8 font-cormorant text-xl leading-relaxed text-gold-soft/85 sm:text-2xl"
            style={{ animationDelay: "200ms" }}
          >
            A premium digital invitation for your shaadi — elegant templates,
            RSVP, and a link your family will actually open.
          </p>
          <div
            className="animate-fade-up mt-10 flex flex-wrap gap-4"
            style={{ animationDelay: "280ms" }}
          >
            <Link href="/login" className="btn-gold">
              Create your site · ₹{PRICE_INR}
            </Link>
            <Link href="/templates" className="btn-ghost">
              Browse templates
            </Link>
          </div>
        </div>
        <HeroComposition />
      </section>

      {/* Live template gallery */}
      <section id="templates" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="section-label">Templates</p>
        <h2 className="max-w-2xl font-playfair text-3xl text-ivory sm:text-4xl">
          Six invitation moods — view a live demo of each.
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_LIST.map((t, i) => (
            <article
              key={t.id}
              className="group panel overflow-hidden transition duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-glow"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <TemplatePreviewArt
                templateId={t.id}
                className="h-44 w-full transition duration-700 group-hover:scale-[1.03]"
              />
              <div className="p-5">
                <p className="font-display text-xs uppercase tracking-[0.22em] text-gold">
                  {t.hindiName}
                </p>
                <h3 className="mt-2 font-playfair text-2xl text-ivory">{t.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gold-soft/70">
                  {t.blurb}
                </p>
                <Link
                  href={`/demo/${t.id}`}
                  className="mt-5 inline-flex text-sm text-gold underline-offset-4 hover:underline"
                >
                  View live demo →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-gold/10 bg-forest-deep/50">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="section-label">Why Kalash</p>
          <h2 className="font-playfair text-3xl text-ivory sm:text-4xl">
            Built for Indian wedding chaos — calmly.
          </h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title}>
                <h3 className="font-cormorant text-2xl text-gold-soft">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-gold-soft/70">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="section-label">Pricing</p>
        <h2 className="font-playfair text-3xl text-ivory sm:text-4xl">
          Simple. One wedding, one beautiful site.
        </h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="panel p-8">
            <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
              One wedding website
            </p>
            <p className="mt-4 font-playfair text-5xl text-ivory">
              ₹{PRICE_INR}
              <span className="ml-2 text-base text-gold-soft/60">one-time</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-gold-soft/80">
              <li>All 8 templates, parallax and music toggle</li>
              <li>Events, gallery, map, countdown, RSVP + CSV</li>
              <li>WhatsApp-ready share link</li>
              <li>Razorpay or UPI. No monthly fee.</li>
            </ul>
            <Link href="/login" className="btn-gold mt-8 w-full sm:w-auto">
              Start free draft
            </Link>
          </div>
          <div className="panel relative overflow-hidden border-gold/40 p-8">
            <div className="pointer-events-none absolute inset-0 bg-gold-sheen opacity-60" />
            <p className="relative font-display text-xs uppercase tracking-[0.25em] text-gold-bright">
              Refer a couple
            </p>
            <p className="relative mt-4 font-playfair text-4xl text-ivory">₹299 then ₹499</p>
            <ul className="relative mt-6 space-y-3 text-sm text-gold-soft/80">
              <li>Your first 10 paid referrals earn ₹299 each</li>
              <li>After that, each paid referral earns ₹499</li>
              <li>Abhinav can switch the whole programme to one phase</li>
              <li>Withdraw approved earnings to your UPI ID</li>
            </ul>
            <Link href="/dashboard/referrals" className="btn-ghost relative mt-8">
              Open referral desk
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials — clearly SAMPLE */}
      <section className="border-y border-gold/10 bg-forest/40">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="section-label">Words from families</p>
          <h2 className="font-playfair text-3xl text-ivory sm:text-4xl">
            Sample stories — not paid reviews.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.name} className="panel p-6">
                <span className="inline-block border border-gold/30 px-2 py-0.5 font-display text-[10px] uppercase tracking-[0.2em] text-gold">
                  {t.note}
                </span>
                <p className="mt-4 font-cormorant text-xl leading-relaxed text-ivory/90">
                  “{t.quote}”
                </p>
                <footer className="mt-4 text-sm text-gold-soft/60">— {t.name}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="section-label">FAQ</p>
        <h2 className="font-playfair text-3xl text-ivory sm:text-4xl">
          Before you begin.
        </h2>
        <div className="mt-10 divide-y divide-gold/15 border-y border-gold/15">
          {FAQS.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="cursor-pointer list-none font-cormorant text-2xl text-gold-soft marker:content-none group-open:text-gold">
                {item.q}
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gold-soft/70">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="panel relative overflow-hidden px-8 py-14 text-center">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(197,160,89,0.16),transparent_60%)]" />
          <p className="relative brand-script text-5xl text-gold-soft sm:text-6xl">
            Let’s begin
          </p>
          <p className="relative mx-auto mt-4 max-w-lg text-sm text-gold-soft/75">
            Prefer a human? Message Abhinav on WhatsApp and we’ll help you pick a
            template and go live.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold relative mt-8"
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

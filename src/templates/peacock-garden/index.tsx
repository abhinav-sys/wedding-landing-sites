"use client";

import "./peacock.css";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { GenericRsvp } from "@/components/invite/GenericRsvp";
import { LanguageToggle } from "@/components/invite/LanguageToggle";
import { ShareBar } from "@/components/invite/ShareBar";
import { MusicToggle } from "@/components/wedding/MusicToggle";
import { useCalendar, useCountdown, useInvite } from "@/lib/invite";
import type { WeddingEvent } from "@/lib/schema";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
import { registerPeacockGardenMessages } from "@/templates/peacock-garden/messages";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import type { TemplateModule } from "@/templates/types";

export const id = "peacock-garden" as const;
export const meta = TEMPLATE_META_SYNC["peacock-garden"];

const ART = "/templates/peacock-garden";
const HERO = `${ART}/scenes/hero-m-576w`;
const PAVILION = `${ART}/scenes/pavilion-1024w`;
const SEAL = `${ART}/ui/feather-medallion-640w`;

export function registerMessages() {
  registerPeacockGardenMessages();
}

registerPeacockGardenMessages();

/** AVIF-first painted art. `alt=""` means decorative. */
function Art({
  base,
  alt = "",
  className,
  priority = false,
  style,
}: {
  base: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" />
      { }
      <img
        src={`${base}.webp`}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        className={className}
        style={style}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : {})}
      />
    </picture>
  );
}

/** One quiet reveal per block. Content is visible without JS; armed only after mount. */
function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) return; // already on screen: never hide it
    setState("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      data-pg-reveal={state === "idle" ? undefined : "armed"}
      data-in={state === "in" ? "true" : undefined}
    >
      {children}
    </div>
  );
}

function Rule() {
  return (
    <span className="pg-rule" aria-hidden>
      <i />
    </span>
  );
}

function SectionHead({
  eyebrow,
  title,
  lead,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  dark?: boolean;
}) {
  return (
    <div className={`pg-head ${dark ? "pg-on-dark" : ""}`}>
      <p className="pg-eyebrow">{eyebrow}</p>
      <h2 className="pg-h2">{title}</h2>
      <Rule />
      {lead && <p className="pg-lead">{lead}</p>}
    </div>
  );
}

/* ---------------------------------- Gate --------------------------------- */

function Gate({
  phase,
  onOpen,
  guestName,
}: {
  phase: "closed" | "opening";
  onOpen: () => void;
  guestName?: string;
}) {
  const { t } = useInvite();
  const greet = guestName
    ? t("pg.gate.greetGuest", { guest: guestName })
    : t("pg.gate.greet");
  return (
    <button
      type="button"
      className="pg-gate"
      data-opening={phase === "opening" ? "true" : "false"}
      onClick={onOpen}
      aria-label={t("pg.gate.cta")}
    >
      <span className="pg-gate__door pg-gate__door--l pg-jaali" aria-hidden />
      <span className="pg-gate__door pg-gate__door--r pg-jaali" aria-hidden />
      <span className="pg-gate__core">
        <Art base={SEAL} className="pg-gate__seal" priority />
        <span className="pg-gate__greet">{greet}</span>
        <span className="pg-gate__cta">{t("pg.gate.cta")}</span>
      </span>
    </button>
  );
}

/* --------------------------------- Header -------------------------------- */

function Header({ mark }: { mark: string }) {
  const { t } = useInvite();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className="pg-header"
      style={
        solid
          ? {
              background: "rgba(11,59,58,.94)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              boxShadow: "0 1px 0 rgba(184,145,46,.4)",
            }
          : undefined
      }
    >
      <span className="pg-header__mark" lang="en">
        {mark}
      </span>
      <div className="flex items-center gap-1">
        <LanguageToggle onDark />
        <a className="pg-header__rsvp" href="#rsvp">
          {t("pg.hero.rsvp")}
        </a>
      </div>
    </header>
  );
}

/* ---------------------------------- Hero --------------------------------- */

function Hero() {
  const { wedding, lang, t } = useInvite();
  const d = wedding.data;
  const groom = lang === "hi" && d.groomNameHi ? d.groomNameHi : d.groomName;
  const bride = lang === "hi" && d.brideNameHi ? d.brideNameHi : d.brideName;
  return (
    <section className="pg-hero" data-section="hero">
      <div className="pg-hero__bg" aria-hidden>
        <Art base={HERO} priority />
      </div>
      <div className="pg-hero__copy">
        <p className="pg-hero__shloka" lang="hi">
          {t("pg.hero.shloka")}
        </p>
        <p className="pg-eyebrow" style={{ color: "var(--pg-gold-light)" }}>
          {t("pg.hero.together")}
        </p>
        <h1 className="pg-hero__names">
          <span className="pg-display">{groom}</span>
          <span className="pg-script">{t("pg.hero.weds")}</span>
          <span className="pg-display">{bride}</span>
        </h1>
        <p className="pg-hero__date">
          {formatWeddingDate(d.weddingDate, lang)}
          {d.weddingTime ? (
            <>
              {" · "}
              <span className="nowrap">{d.weddingTime}</span>
            </>
          ) : null}
        </p>
        <div className="pg-hero__cta">
          <a className="pg-btn pg-btn--gold" href="#rsvp">
            {t("pg.hero.cta")}
          </a>
          <a className="pg-btn pg-btn--ghost-light" href="#events">
            {t("pg.hero.events")}
          </a>
        </div>
      </div>
      <div className="pg-hero__frame" aria-hidden>
        <Art base={HERO} />
      </div>
    </section>
  );
}

/* ------------------------------- Invitation ------------------------------ */

function InvitationCard() {
  const { wedding, lang, t } = useInvite();
  const d = wedding.data;
  const groom = lang === "hi" && d.groomNameHi ? d.groomNameHi : d.groomName;
  const bride = lang === "hi" && d.brideNameHi ? d.brideNameHi : d.brideName;
  return (
    <section className="pg-sec pg-invite" data-section="invitation">
      <div className="pg-container">
        <Reveal>
          <div className="pg-card-arch">
            <Art base={SEAL} className="pg-card-arch__seal" />
            <p className="pg-eyebrow">{t("pg.invite.with")}</p>
            <p className="pg-body pg-muted">{d.groomParents}</p>
            <p className="pg-script" style={{ color: "var(--pg-gold)", fontSize: 32 }}>
              {t("pg.invite.and")}
            </p>
            <p className="pg-body pg-muted">{d.brideParents}</p>
            <Rule />
            <p className="pg-lead" style={{ maxWidth: "30ch" }}>
              {d.invitationLine}
            </p>
            <p className="pg-card-names">
              {groom} <em>&amp;</em> {bride}
            </p>
            <p className="pg-body pg-muted">
              {formatWeddingDate(d.weddingDate, lang)}
              {d.weddingTime ? (
                <>
                  {" · "}
                  <span className="nowrap">{d.weddingTime}</span>
                </>
              ) : null}
            </p>
            {d.venueName && (
              <p className="pg-body" style={{ fontWeight: 500 }}>
                {d.venueName}
                {d.venueAddress ? `, ${d.venueAddress}` : ""}
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- Story -------------------------------- */

function Story() {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  const text = d.coupleBio || d.loveStory;
  const milestones = d.story?.milestones ?? [];
  if (!text && milestones.length === 0) return null;
  return (
    <section className="pg-sec pg-story" data-section="story">
      <div className="pg-container">
        <Reveal>
          <div className="pg-story__grid">
            <div className="pg-story__art">
              <Art base={PAVILION} alt="" />
            </div>
            <div className="pg-story__copy">
              <p className="pg-eyebrow">{t("pg.story.eyebrow")}</p>
              <h2 className="pg-h2">{t("pg.story.title")}</h2>
              <Rule />
              {text && <p className="pg-body" style={{ maxWidth: "52ch" }}>{text}</p>}
              {milestones.length > 0 && (
                <ol className="pg-timeline">
                  {milestones.map((m) => (
                    <li key={m.id}>
                      <b>{m.year}</b>
                      <div>
                        <h3 className="pg-h3" style={{ fontSize: "calc(var(--pg-fs-h3) * 0.8)" }}>
                          {m.title}
                        </h3>
                        <p className="pg-body pg-muted">{m.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- Events -------------------------------- */

const ACCENT_VAR: Record<string, string> = {
  haldi: "var(--pg-acc-haldi)",
  mehendi: "var(--pg-acc-mehendi)",
  mehndi: "var(--pg-acc-mehendi)",
  sangeet: "var(--pg-acc-sangeet)",
  pheras: "var(--pg-acc-pheras)",
  reception: "var(--pg-acc-reception)",
};
const ACCENT_ORDER = ["pheras", "mehendi", "sangeet", "haldi", "reception"];

function accentKey(event: WeddingEvent, i: number) {
  const key = (event.accent || event.name).toLowerCase();
  for (const k of Object.keys(ACCENT_VAR)) if (key.includes(k)) return k;
  return ACCENT_ORDER[i % ACCENT_ORDER.length];
}

function dayParts(iso: string, lang: "en" | "hi") {
  const d = new Date(iso.includes("T") ? iso : `${iso}T12:00:00+05:30`);
  const tz = "Asia/Kolkata";
  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  return {
    day: d.toLocaleDateString(locale, { day: "numeric", timeZone: tz }),
    month: d.toLocaleDateString(locale, { month: "short", timeZone: tz }),
    weekday: d.toLocaleDateString(locale, { weekday: "short", timeZone: tz }),
  };
}

function Events() {
  const { wedding, lang, t } = useInvite();
  const calendar = useCalendar();
  const [openCal, setOpenCal] = useState<string | null>(null);
  const events = wedding.data.events ?? [];
  if (events.length === 0) return null;
  return (
    <section id="events" className="pg-sec" data-section="events">
      <div className="pg-container">
        <SectionHead eyebrow={t("pg.events.eyebrow")} title={t("pg.events.title")} />
        <Reveal>
          <div className="pg-events__grid">
            {events.map((event, i) => {
              const key = accentKey(event, i);
              const parts = dayParts(event.date, lang);
              const links = calendar.eventLinks(event.id);
              const map = event.mapLink || wedding.data.mapLink;
              return (
                <article key={event.id} className="pg-event" aria-labelledby={`pg-ev-${event.id}`}>
                  <div
                    className={`pg-event__top pg-event__top--${key}`}
                    style={{ background: ACCENT_VAR[key] }}
                  >
                    <time className="pg-event__date" dateTime={event.date}>
                      <b>{parts.day}</b>
                      <span>{parts.month}</span>
                    </time>
                    <div>
                      <p className="pg-eyebrow" style={{ color: "inherit", opacity: 0.9 }}>
                        {t("pg.events.day", { n: i + 1 })} · {parts.weekday}
                      </p>
                      <h3 id={`pg-ev-${event.id}`} className="pg-h3" style={{ color: "inherit" }}>
                        {lang === "hi" && event.hindiName ? event.hindiName : event.name}
                      </h3>
                    </div>
                  </div>
                  <div className="pg-event__body">
                    {event.time && (
                      <p className="pg-body" style={{ fontWeight: 600, color: "var(--pg-teal-deep)" }}>
                        <span className="nowrap">{event.time}</span>
                      </p>
                    )}
                    {event.venue && <p className="pg-body pg-muted">{event.venue}</p>}
                    {event.dressCode && (
                      <p className="pg-body pg-muted">
                        {t("pg.events.dress", { dress: event.dressCode })}
                      </p>
                    )}
                    <div className="pg-event__actions">
                      {map && (
                        <a
                          className="pg-btn pg-btn--ghost pg-btn--block"
                          href={map}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t("pg.events.route")}
                        </a>
                      )}
                      <button
                        type="button"
                        className="pg-btn pg-btn--teal pg-btn--block"
                        aria-expanded={openCal === event.id}
                        onClick={() => setOpenCal((v) => (v === event.id ? null : event.id))}
                      >
                        {t("pg.events.calendar")}
                      </button>
                      {openCal === event.id && (
                        <div className="pg-event__pop">
                          {links.google && (
                            <a href={links.google} target="_blank" rel="noreferrer">
                              Google
                            </a>
                          )}
                          {links.outlook && (
                            <a href={links.outlook} target="_blank" rel="noreferrer">
                              Outlook
                            </a>
                          )}
                          {links.ics && <a href={links.ics}>Apple (.ics)</a>}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- Countdown ------------------------------ */

function Countdown() {
  const { wedding, t } = useInvite();
  const { parts, phase } = useCountdown(wedding.data.weddingDate);
  const cells: Array<[string, number | null]> = [
    [t("pg.countdown.days"), parts ? parts.days : null],
    [t("pg.countdown.hours"), parts ? parts.hours : null],
    [t("pg.countdown.minutes"), parts ? parts.minutes : null],
    [t("pg.countdown.seconds"), parts ? parts.seconds : null],
  ];
  return (
    <section className="pg-sec pg-countdown pg-jaali" data-section="countdown">
      <div className="pg-container">
        <SectionHead
          dark
          eyebrow={t("pg.countdown.eyebrow")}
          title={t("pg.countdown.title")}
          lead={
            phase === "live"
              ? t("pg.countdown.live")
              : phase === "after"
                ? t("pg.countdown.after")
                : undefined
          }
        />
        <div className="pg-countdown__grid" role="timer" aria-live="off">
          {cells.map(([label, value]) => (
            <div key={label} className="pg-orb">
              <b>{value === null ? "––" : String(value).padStart(2, "0")}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Gallery ------------------------------- */

function Gallery() {
  const { wedding, t } = useInvite();
  const items = wedding.data.gallery ?? [];
  if (items.length === 0) return null;
  return (
    <section className="pg-sec" data-section="gallery">
      <div className="pg-container">
        <SectionHead eyebrow={t("pg.gallery.eyebrow")} title={t("pg.gallery.title")} />
        <Reveal>
          <div className="pg-gallery__grid">
            {items.slice(0, 8).map((g) => (
              <figure key={g.id} className="pg-gallery__item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.caption || ""} loading="lazy" decoding="async" />
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- RSVP --------------------------------- */

function Rsvp() {
  const { wedding, t } = useInvite();
  const theme = THEMES["peacock-garden"];
  return (
    <section id="rsvp" className="pg-sec pg-rsvp" data-section="rsvp">
      <div className="pg-container">
        <SectionHead eyebrow={t("pg.rsvp.eyebrow")} title={t("pg.rsvp.title")} lead={wedding.data.rsvpMessage} />
        <Reveal>
          <div className="pg-rsvp__card">
            {wedding.data.rsvpEnabled ? (
              <GenericRsvp theme={theme} />
            ) : (
              <p className="pg-body pg-muted" style={{ textAlign: "center" }}>
                RSVP is closed for this invitation.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------- Venue -------------------------------- */

function Venue() {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  if (!d.venueName && !d.mapEmbedUrl) return null;
  return (
    <section className="pg-sec" data-section="venue">
      <div className="pg-container">
        <Reveal>
          <div className="pg-venue__grid">
            <div className="pg-venue__info">
              <p className="pg-eyebrow">{t("pg.venue.eyebrow")}</p>
              <h2 className="pg-h2">{t("pg.venue.title")}</h2>
              <Rule />
              <p className="pg-h3">{d.venueName}</p>
              {d.venueAddress && <p className="pg-body pg-muted">{d.venueAddress}</p>}
              {d.mapLink && (
                <a className="pg-btn pg-btn--teal" href={d.mapLink} target="_blank" rel="noreferrer">
                  {t("pg.venue.route")}
                </a>
              )}
            </div>
            <div className="pg-venue__map">
              {d.mapEmbedUrl && (
                <iframe
                  title={d.venueName || "Venue map"}
                  src={d.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- Footer -------------------------------- */

function Footer() {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  return (
    <footer className="pg-footer pg-jaali" data-section="footer" style={{ paddingTop: 0 }}>
      <div className="pg-footer__scene" aria-hidden>
        <Art base={PAVILION} />
      </div>
      <div className="pg-footer__inner">
        <p className="pg-script" style={{ fontSize: "var(--pg-fs-script)" }}>
          {t("pg.footer.thanks")}
        </p>
        <p className="pg-display" style={{ fontSize: "var(--pg-fs-h2)" }}>
          {d.groomName} &amp; {d.brideName}
        </p>
        <ShareBar
          className="items-center"
          primaryClass="pg-btn pg-btn--gold"
          secondaryClass="pg-btn pg-btn--ghost-light"
        />
        <p className="pg-eyebrow" style={{ color: "var(--pg-on-dark-muted)" }}>
          {t("pg.footer.made")}
        </p>
      </div>
    </footer>
  );
}

/* --------------------------------- Template ------------------------------ */

export function Render({
  wedding,
  data: dataProp,
  showWatermark = false,
  preview = false,
}: TemplateRenderProps) {
  const { guest, wedding: ctx } = useInvite();
  const data = dataProp || wedding?.data || ctx.data;
  const theme = THEMES["peacock-garden"];
  const watermark = showWatermark || (wedding ? wedding.paymentStatus !== "paid" : false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(preview ? "open" : "closed");

  useEffect(() => {
    if (preview) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("pg-gate-open") === "1";
    } catch {
      /* private mode */
    }
    if (reduce || seen) setPhase("open");
  }, [preview]);

  useEffect(() => {
    if (phase === "open") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [phase]);

  function openGate() {
    if (phase !== "closed") return;
    try {
      window.sessionStorage.setItem("pg-gate-open", "1");
    } catch {
      /* private mode */
    }
    setPhase("opening");
    window.setTimeout(() => setPhase("open"), 1150);
  }

  const mark = data.monogram || `${data.groomName?.[0] ?? "V"} & ${data.brideName?.[0] ?? "A"}`;
  const guestName = guest?.name?.split(" ")[0];

  return (
    <div data-template="peacock-garden" className="relative min-h-screen overflow-x-hidden">
      {phase !== "open" && <Gate phase={phase} onOpen={openGate} guestName={guestName} />}
      <div inert={phase !== "open"} aria-hidden={phase !== "open"}>
        <Header mark={mark} />
        <main>
          <Hero />
          <InvitationCard />
          <Story />
          <Events />
          <Countdown />
          <Gallery />
          <Rsvp />
          <Venue />
        </main>
        <Footer />
        <MusicToggle src={data.musicUrl || undefined} title={data.musicTitle} theme={theme} />
        {watermark && (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
            <p
              className="rotate-[-28deg] select-none text-center text-3xl font-semibold uppercase tracking-[0.25em] opacity-[0.14] sm:text-5xl"
              style={{ color: "var(--pg-teal-deep)" }}
            >
              Preview — pay ₹999 to publish
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const mod: TemplateModule = { id, meta, Render, registerMessages };
export default mod;

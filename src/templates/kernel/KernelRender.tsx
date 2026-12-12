"use client";

import "./kernel.css";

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
import {
  resetScrollToTop,
  shouldHonorAutomatedGateSkip,
  subscribeFreshPageRestore,
} from "@/lib/invite/fresh-start";
import type { WeddingEvent } from "@/lib/schema";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { Frame } from "@/templates/kernel/frames";
import { Opening, Petals } from "@/templates/kernel/Opening";
import type { TemplateDef } from "@/templates/kernel/def";
import { skinToCssVars } from "@/templates/kernel/skin";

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

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) return;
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
      data-kn-reveal={state === "idle" ? undefined : "armed"}
      data-in={state === "in" ? "true" : undefined}
    >
      {children}
    </div>
  );
}

function Rule() {
  return (
    <span className="kn-rule" aria-hidden>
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
    <div className={`kn-head ${dark ? "kn-on-dark" : ""}`}>
      <p className="kn-eyebrow">{eyebrow}</p>
      <h2 className="kn-h2">{title}</h2>
      <Rule />
      {lead && <p className="kn-lead">{lead}</p>}
    </div>
  );
}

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
      className="kn-header"
      style={
        solid
          ? {
              background: "color-mix(in srgb, var(--kn-accent) 94%, transparent)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              boxShadow: "0 1px 0 color-mix(in srgb, var(--kn-gold) 40%, transparent)",
            }
          : undefined
      }
    >
      <span className="kn-header__mark" lang="en">
        {mark}
      </span>
      <div className="flex items-center gap-1">
        <LanguageToggle onDark />
        <a className="kn-header__rsvp" href="#rsvp">
          {t("kn.hero.rsvp")}
        </a>
      </div>
    </header>
  );
}

function Hero({ def }: { def: TemplateDef }) {
  const { wedding, lang, t } = useInvite();
  const d = wedding.data;
  const groom = lang === "hi" && d.groomNameHi ? d.groomNameHi : d.groomName;
  const bride = lang === "hi" && d.brideNameHi ? d.brideNameHi : d.brideName;
  const layout = def.layout.hero;
  return (
    <section className="kn-hero" data-section="hero" data-hero={layout}>
      <div className="kn-hero__bg" aria-hidden>
        <Art base={def.art?.hero || def.kit.hero} priority />
      </div>
      <div className="kn-hero__copy">
        <p className="kn-hero__shloka" lang="hi">
          {t("kn.hero.shloka")}
        </p>
        <p className="kn-eyebrow" style={{ color: "var(--kn-gold-light)" }}>
          {t("kn.hero.together")}
        </p>
        <h1 className="kn-hero__names">
          <span className="kn-display">{groom}</span>
          <span className="kn-script">{t("kn.hero.weds")}</span>
          <span className="kn-display">{bride}</span>
        </h1>
        <p className="kn-hero__date">
          {formatWeddingDate(d.weddingDate, lang)}
          {d.weddingTime ? (
            <>
              {" · "}
              <span className="nowrap">{d.weddingTime}</span>
            </>
          ) : null}
        </p>
        <div className="kn-hero__cta">
          <a className="kn-btn kn-btn--gold" href="#rsvp">
            {t("kn.hero.cta")}
          </a>
          <a className="kn-btn kn-btn--ghost-light" href="#events">
            {t("kn.hero.events")}
          </a>
        </div>
      </div>
      {layout === "split" && (
        <div className="kn-hero__frame" aria-hidden>
          <Frame motif={def.frame}>
            <Art base={def.art?.hero || def.kit.hero} />
          </Frame>
        </div>
      )}
    </section>
  );
}

function Blessing({ def }: { def: TemplateDef }) {
  const { lang, t } = useInvite();
  if (!def.art) return null;
  const shloka = def.shloka ? (lang === "hi" ? def.shloka.hi : def.shloka.en) : t("kn.hero.shloka");
  return (
    <section className="kn-sec kn-blessing" data-section="blessing">
      <div className="kn-container">
        <div className="kn-blessing__frame">
          <Art base={def.art.garland} className="kn-blessing__garland" />
          <p className="kn-eyebrow">{t("kn.blessing.eyebrow")}</p>
          <div className="kn-blessing__deity">
            <Art base={def.art.deity} alt="" />
          </div>
          <p className="kn-blessing__shloka kn-gold-text" lang={lang === "hi" ? "hi" : "en"}>
            {shloka}
          </p>
          <Rule />
        </div>
      </div>
    </section>
  );
}

function InvitationCard({ def }: { def: TemplateDef }) {
  const { wedding, lang, t } = useInvite();
  const d = wedding.data;
  const groom = lang === "hi" && d.groomNameHi ? d.groomNameHi : d.groomName;
  const bride = lang === "hi" && d.brideNameHi ? d.brideNameHi : d.brideName;
  return (
    <section className="kn-sec kn-invite" data-section="invitation">
      <div className="kn-container">
        <Reveal>
          <div className="kn-card-arch">
            <Art base={def.kit.medallion} className="kn-card-arch__seal" />
            <p className="kn-eyebrow">{t("kn.invite.with")}</p>
            <p className="kn-body kn-muted">{d.groomParents}</p>
            <p className="kn-script" style={{ color: "var(--kn-gold)", fontSize: 32 }}>
              {t("kn.invite.and")}
            </p>
            <p className="kn-body kn-muted">{d.brideParents}</p>
            <Rule />
            <p className="kn-lead" style={{ maxWidth: "30ch" }}>
              {d.invitationLine}
            </p>
            <p className="kn-card-names">
              {groom} <em>&amp;</em> {bride}
            </p>
            <p className="kn-body kn-muted">
              {formatWeddingDate(d.weddingDate, lang)}
              {d.weddingTime ? (
                <>
                  {" · "}
                  <span className="nowrap">{d.weddingTime}</span>
                </>
              ) : null}
            </p>
            {d.venueName && (
              <p className="kn-body" style={{ fontWeight: 500 }}>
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

function Story({ def }: { def: TemplateDef }) {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  const text = d.coupleBio || d.loveStory;
  const milestones = d.story?.milestones ?? [];
  if (!text && milestones.length === 0) return null;
  return (
    <section className="kn-sec kn-story" data-section="story">
      <div className="kn-container">
        <Reveal>
          <div className="kn-story__grid">
            <div className="kn-story__art">
              <Frame motif={def.frame}>
                <Art base={def.kit.pavilion} alt="" />
              </Frame>
            </div>
            <div className="kn-story__copy">
              <p className="kn-eyebrow">{t("kn.story.eyebrow")}</p>
              <h2 className="kn-h2">{t("kn.story.title")}</h2>
              <Rule />
              {text && (
                <p className="kn-body" style={{ maxWidth: "52ch" }}>
                  {text}
                </p>
              )}
              {milestones.length > 0 && (
                <ol className="kn-timeline">
                  {milestones.map((m) => (
                    <li key={m.id}>
                      <b>{m.year}</b>
                      <div>
                        <h3 className="kn-h3" style={{ fontSize: "calc(var(--kn-fs-h3) * 0.8)" }}>
                          {m.title}
                        </h3>
                        <p className="kn-body kn-muted">{m.body}</p>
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

const ACCENT_VAR: Record<string, string> = {
  haldi: "var(--kn-acc-haldi)",
  mehendi: "var(--kn-acc-mehendi)",
  mehndi: "var(--kn-acc-mehendi)",
  sangeet: "var(--kn-acc-sangeet)",
  pheras: "var(--kn-acc-pheras)",
  reception: "var(--kn-acc-reception)",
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

function sceneFor(def: TemplateDef, key: string): string | undefined {
  const scenes = def.art?.scenes;
  if (!scenes) return undefined;
  const map = scenes as Record<string, string | undefined>;
  return map[key] || map[key === "mehndi" ? "mehendi" : key];
}

function Events({ def }: { def: TemplateDef }) {
  const { wedding, lang, t } = useInvite();
  const calendar = useCalendar();
  const [openCal, setOpenCal] = useState<string | null>(null);
  const events = wedding.data.events ?? [];
  if (events.length === 0) return null;
  return (
    <section id="events" className="kn-sec" data-section="events">
      <div className="kn-container">
        <SectionHead eyebrow={t("kn.events.eyebrow")} title={t("kn.events.title")} />
        <Reveal>
          <div className="kn-events__grid">
            {events.map((event, i) => {
              const key = accentKey(event, i);
              const parts = dayParts(event.date, lang);
              const links = calendar.eventLinks(event.id);
              const map = event.mapLink || wedding.data.mapLink;
              const hasScene = Boolean(sceneFor(def, key));
              return (
                <article
                  key={event.id}
                  className={`kn-event ${hasScene ? "kn-event--scene" : ""}`}
                  aria-labelledby={`kn-ev-${event.id}`}
                >
                  {hasScene && (
                    <div className="kn-event__scene">
                      <Art base={sceneFor(def, key)!} alt="" />
                      <h3 className="kn-event__scene-title" lang={lang === "hi" ? "hi" : undefined}>
                        {lang === "hi" && event.hindiName ? event.hindiName : event.name}
                      </h3>
                    </div>
                  )}
                  <div
                    className={`kn-event__top kn-event__top--${key}`}
                    style={hasScene ? undefined : { background: ACCENT_VAR[key] }}
                  >
                    <time className="kn-event__date" dateTime={event.date}>
                      <b>{parts.day}</b>
                      <span>{parts.month}</span>
                    </time>
                    <div>
                      <p className="kn-eyebrow" style={{ color: "inherit", opacity: 0.9 }}>
                        {t("kn.events.day", { n: i + 1 })} · {parts.weekday}
                      </p>
                      <h3 id={`kn-ev-${event.id}`} className="kn-h3" style={{ color: "inherit" }}>
                        {lang === "hi" && event.hindiName ? event.hindiName : event.name}
                      </h3>
                    </div>
                  </div>
                  <div className="kn-event__body">
                    {event.time && (
                      <p className="kn-body kn-event__time">
                        <span className="nowrap">{event.time}</span>
                      </p>
                    )}
                    {event.venue && <p className="kn-body kn-muted">{event.venue}</p>}
                    {event.dressCode && (
                      <p className="kn-body kn-muted">
                        {t("kn.events.dress", { dress: event.dressCode })}
                      </p>
                    )}
                    <div className="kn-event__actions">
                      {map && (
                        <a
                          className={`kn-btn kn-btn--block ${hasScene ? "kn-btn--ghost-light" : "kn-btn--ghost"}`}
                          href={map}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t("kn.events.route")}
                        </a>
                      )}
                      <button
                        type="button"
                        className={`kn-btn kn-btn--block ${hasScene ? "kn-btn--gold" : "kn-btn--teal"}`}
                        aria-expanded={openCal === event.id}
                        onClick={() => setOpenCal((v) => (v === event.id ? null : event.id))}
                      >
                        {t("kn.events.calendar")}
                      </button>
                      {openCal === event.id && (
                        <div className="kn-event__pop">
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

function Countdown() {
  const { wedding, t } = useInvite();
  const { parts, phase } = useCountdown(wedding.data.weddingDate);
  const cells: Array<[string, number | null]> = [
    [t("kn.countdown.days"), parts ? parts.days : null],
    [t("kn.countdown.hours"), parts ? parts.hours : null],
    [t("kn.countdown.minutes"), parts ? parts.minutes : null],
    [t("kn.countdown.seconds"), parts ? parts.seconds : null],
  ];
  return (
    <section className="kn-sec kn-countdown kn-jaali" data-section="countdown">
      <div className="kn-container">
        <SectionHead
          dark
          eyebrow={t("kn.countdown.eyebrow")}
          title={t("kn.countdown.title")}
          lead={
            phase === "live"
              ? t("kn.countdown.live")
              : phase === "after"
                ? t("kn.countdown.after")
                : undefined
          }
        />
        <div className="kn-countdown__grid" role="timer" aria-live="off">
          {cells.map(([label, value]) => (
            <div key={label} className="kn-orb">
              <b>{value === null ? "––" : String(value).padStart(2, "0")}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery({ def }: { def: TemplateDef }) {
  const { wedding, t } = useInvite();
  const items = wedding.data.gallery ?? [];
  if (items.length === 0) return null;
  return (
    <section className="kn-sec" data-section="gallery">
      <div className="kn-container">
        <SectionHead eyebrow={t("kn.gallery.eyebrow")} title={t("kn.gallery.title")} />
        <Reveal>
          <div className="kn-gallery__grid">
            {items.slice(0, 8).map((g) => (
              <figure key={g.id} className="kn-gallery__item">
                <Frame motif={def.frame}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt={g.caption || ""} loading="lazy" decoding="async" />
                </Frame>
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Rsvp({ themeId }: { themeId: string }) {
  const { wedding, t } = useInvite();
  const theme = THEMES[themeId as keyof typeof THEMES] ?? THEMES["peacock-garden"];
  return (
    <section id="rsvp" className="kn-sec kn-rsvp" data-section="rsvp">
      <div className="kn-container">
        <SectionHead
          eyebrow={t("kn.rsvp.eyebrow")}
          title={t("kn.rsvp.title")}
          lead={wedding.data.rsvpMessage}
        />
        <Reveal>
          <div className="kn-rsvp__card">
            {wedding.data.rsvpEnabled ? (
              <GenericRsvp theme={theme} />
            ) : (
              <p className="kn-body kn-muted" style={{ textAlign: "center" }}>
                RSVP is closed for this invitation.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Venue() {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  if (!d.venueName && !d.mapEmbedUrl) return null;
  return (
    <section className="kn-sec" data-section="venue">
      <div className="kn-container">
        <Reveal>
          <div className="kn-venue__grid">
            <div className="kn-venue__info">
              <p className="kn-eyebrow">{t("kn.venue.eyebrow")}</p>
              <h2 className="kn-h2">{t("kn.venue.title")}</h2>
              <Rule />
              <p className="kn-h3">{d.venueName}</p>
              {d.venueAddress && <p className="kn-body kn-muted">{d.venueAddress}</p>}
              {d.mapLink && (
                <a className="kn-btn kn-btn--teal" href={d.mapLink} target="_blank" rel="noreferrer">
                  {t("kn.venue.route")}
                </a>
              )}
            </div>
            <div className="kn-venue__map">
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

function Footer({ def }: { def: TemplateDef }) {
  const { wedding, t } = useInvite();
  const d = wedding.data;
  return (
    <footer className="kn-footer kn-jaali" data-section="footer" style={{ paddingTop: 0 }}>
      <div className="kn-footer__scene" aria-hidden>
        <Art base={def.art?.closing || def.kit.pavilion} />
      </div>
      <div className="kn-footer__inner">
        <p className="kn-script" style={{ fontSize: "var(--kn-fs-script)" }}>
          {t("kn.footer.thanks")}
        </p>
        <p className="kn-display" style={{ fontSize: "var(--kn-fs-h2)" }}>
          {d.groomName} &amp; {d.brideName}
        </p>
        <ShareBar
          className="items-center"
          primaryClass="kn-btn kn-btn--gold"
          secondaryClass="kn-btn kn-btn--ghost-light"
        />
        <p className="kn-eyebrow" style={{ color: "var(--kn-on-dark-muted)" }}>
          {t("kn.footer.made")}
        </p>
      </div>
    </footer>
  );
}

export type KernelRenderProps = TemplateRenderProps & {
  def: TemplateDef;
};

export function KernelRender({
  def,
  wedding,
  data: dataProp,
  showWatermark = false,
  preview = false,
}: KernelRenderProps) {
  const { guest, wedding: ctx } = useInvite();
  const data = dataProp || wedding?.data || ctx.data;
  const theme = THEMES[def.meta.id as keyof typeof THEMES] ?? THEMES["peacock-garden"];
  const watermark = showWatermark || (wedding ? wedding.paymentStatus !== "paid" : false);
  const storageKey = def.opening.storageKey ?? `${def.meta.id}-gate-open`;
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(preview ? "open" : "closed");

  useEffect(() => {
    if (preview) return;
    resetScrollToTop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || shouldHonorAutomatedGateSkip(storageKey)) setPhase("open");
    return subscribeFreshPageRestore(() => setPhase("closed"));
  }, [preview, storageKey]);

  useEffect(() => {
    if (preview) return;
    if (phase === "open") {
      resetScrollToTop();
      return;
    }
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [phase, preview]);

  function openGate() {
    if (phase !== "closed") return;
    resetScrollToTop();
    setPhase("opening");
    window.setTimeout(() => setPhase("open"), 1150);
  }

  const mark = data.monogram || `${data.groomName?.[0] ?? "V"} & ${data.brideName?.[0] ?? "A"}`;
  const guestName = guest?.name?.split(" ")[0];
  const enabled = new Set(def.sections);
  const cssVars = skinToCssVars(def) as CSSProperties;

  return (
    <div
      data-template={def.meta.id}
      data-kernel=""
      className="relative min-h-screen overflow-x-hidden"
      style={cssVars}
    >
      {phase !== "open" && (
        <Opening
          kind={def.opening.kind}
          phase={phase}
          onOpen={openGate}
          medallion={def.kit.medallion}
          guestName={guestName}
          gateDoors={def.art?.gateDoors}
          seal={def.art?.seal}
        />
      )}
      {def.art && phase === "open" && <Petals count={10} />}
      <div inert={phase !== "open"} aria-hidden={phase !== "open"}>
        <Header mark={mark} />
        <main>
          <Hero def={def} />
          {def.art && <Blessing def={def} />}
          {enabled.has("invitation") && <InvitationCard def={def} />}
          {enabled.has("story") && <Story def={def} />}
          {enabled.has("events") && <Events def={def} />}
          {enabled.has("countdown") && <Countdown />}
          {enabled.has("gallery") && <Gallery def={def} />}
          {enabled.has("rsvp") && <Rsvp themeId={def.meta.id} />}
          {enabled.has("venue") && <Venue />}
        </main>
        {enabled.has("footer") && <Footer def={def} />}
        <MusicToggle src={data.musicUrl || undefined} title={data.musicTitle} theme={theme} />
        {watermark && (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
            <p
              className="rotate-[-28deg] select-none text-center text-3xl font-semibold uppercase tracking-[0.25em] opacity-[0.14] sm:text-5xl"
              style={{ color: "var(--kn-accent)" }}
            >
              Preview — pay to publish
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

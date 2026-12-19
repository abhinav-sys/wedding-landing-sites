"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { LanguageToggle } from "@/components/invite/LanguageToggle";
import { RsvpForm } from "@/components/wedding/RsvpForm";
import { useInvite } from "@/lib/invite";
import type { TemplateId, WeddingData } from "@/lib/schema";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";
import { Divider, FlowerFrame } from "./ornaments";
import { useInviteSound } from "./sound";
import type { SceneApi } from "./stage";

type Words = { en: string; hi: string };

export type InviteDesign = {
  themeId: TemplateId;
  load: () => Promise<(host: HTMLElement) => SceneApi>;
  eyebrow: Words;
  openLabel: Words;
  nextLabel: Words;
  /** Show one of the couple photos, each in a different frame, on the ceremony cards. */
  photos?: boolean;
  colors: { ink: string; night: string; accent: string; onAccent: string; fallback: string };
};

type Props = {
  design: InviteDesign;
  data: WeddingData;
  watermark: boolean;
  weddingId?: string;
  slug?: string;
};

const TEXT = {
  en: { welcome: "Welcome", story: "Our story", moments: "Moments", rsvp: "RSVP", back: "Back", maps: "Open in Maps", dress: "Dress", of: "of", unpaid: "Preview · Unpaid" },
  hi: { welcome: "स्वागत", story: "हमारी कहानी", moments: "यादें", rsvp: "आपका उत्तर", back: "पीछे", maps: "नक्शा खोलें", dress: "परिधान", of: "में से", unpaid: "पूर्वावलोकन · भुगतान बाकी" },
};

const FRAMES = [
  { borderRadius: "999px 999px 14px 14px" },
  { borderRadius: "999px" },
  { clipPath: "polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)" },
  { borderRadius: "48% 10px 48% 10px" },
  { clipPath: "polygon(50% 0, 100% 24%, 100% 100%, 0 100%, 0 24%)" },
];

/** Opening gesture + chapter cards + RSVP, shared by every 3D design. */
export function ChapterInvite({ design, data, watermark, weddingId, slug }: Props) {
  const { lang } = useInvite();
  const text = TEXT[lang === "hi" ? "hi" : "en"];
  const say = (words: Words) => (lang === "hi" ? words.hi : words.en);
  const hindi = lang === "hi";

  const hostRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const [opened, setOpened] = useState(false);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const sound = useInviteSound(data.musicUrl);

  const couple = hindi && data.brideNameHi && data.groomNameHi
    ? `${data.brideNameHi} और ${data.groomNameHi}`
    : `${data.brideName} & ${data.groomName}`;
  const date = (iso: string) => formatWeddingDate(iso, hindi ? "hi" : "en");

  const chapters = useMemo(() => {
    const list: { kind: "welcome" | "story" | "event" | "gallery" | "rsvp"; event?: number }[] = [{ kind: "welcome" }];
    if (data.coupleBio || data.loveStory) list.push({ kind: "story" });
    data.events?.forEach((_, i) => list.push({ kind: "event", event: i }));
    if (data.gallery?.length) list.push({ kind: "gallery" });
    list.push({ kind: "rsvp" });
    return list;
  }, [data]);

  const current = Math.min(index, chapters.length - 1);
  const chapter = chapters[current];
  const event = chapter.event === undefined ? undefined : data.events[chapter.event];
  const eventName = event ? (hindi && event.hindiName) || event.name : "";
  const label = { welcome: text.welcome, story: text.story, gallery: text.moments, rsvp: text.rsvp, event: eventName }[chapter.kind];

  const { load } = design;
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    void load().then((start) => {
      if (cancelled) return;
      try {
        apiRef.current = start(host);
        setReady(true);
      } catch {
        // No WebGL: the gradient behind the canvas stays and the text still reads.
      }
    });
    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
      setReady(false);
    };
  }, [load]);

  // `ready` replays the current position if the scene finished loading late.
  useEffect(() => {
    if (opened) apiRef.current?.open();
    apiRef.current?.rooms?.(chapters.map((c) => (c.event === undefined ? c.kind : data.events[c.event].name)));
    apiRef.current?.goTo(current, opened && current === chapters.length - 1);
  }, [ready, opened, current, chapters, data]);

  const { colors } = design;
  const button = "rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition active:scale-95 disabled:opacity-30";
  const filled = {
    background: `linear-gradient(180deg, #ffffff55, transparent 55%), ${colors.accent}`,
    color: colors.onAccent,
    boxShadow: `0 0 0 2px ${colors.night}, 0 0 0 3px ${colors.accent}, 0 6px 22px #0007`,
  };
  const card = {
    background: `linear-gradient(180deg, ${colors.night}e6, ${colors.night}c4)`,
    borderColor: `${colors.accent}aa`,
    // A second gold line inside the edge.
    boxShadow: `inset 0 0 0 4px ${colors.night}, inset 0 0 0 5px ${colors.accent}55, 0 18px 40px #0006`,
  };
  // Devanagari has no script face, so Hindi keeps its own serif.
  const script = { fontFamily: hindi ? "var(--font-tiro), serif" : "var(--font-great-vibes), cursive", color: colors.accent };
  const next = (to: number) => {
    sound.chime();
    setIndex(to);
  };

  return (
    <main className="fixed inset-0 overflow-hidden" style={{ background: colors.fallback, color: colors.ink }}>
      <div ref={hostRef} aria-hidden className="absolute inset-0 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" />
      <FlowerFrame accent={colors.accent} />
      <LanguageToggle onDark className="absolute right-3 top-9 z-40" />
      {opened && (
        <button
          type="button"
          onClick={sound.toggle}
          aria-label={sound.muted ? "Turn sound on" : "Turn sound off"}
          aria-pressed={!sound.muted}
          className="absolute left-3 top-9 z-40 flex h-11 w-11 items-center justify-center rounded-full border"
          style={{ background: `${colors.night}cc`, borderColor: `${colors.accent}88` }}
        >
          {sound.muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
        </button>
      )}

      {watermark && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <p className="-rotate-[24deg] whitespace-nowrap text-3xl font-semibold uppercase tracking-[0.3em] text-white/25 sm:text-6xl">
            {text.unpaid}
          </p>
        </div>
      )}

      {!opened ? (
        <section className="absolute inset-0 z-10 flex flex-col items-center justify-between px-5 pb-28 pt-24 text-center [@media(max-height:700px)]:pt-20">
          <div className="rounded-t-[7rem] rounded-b-3xl border px-9 pb-6 pt-9 backdrop-blur-sm [@media(max-height:700px)]:pb-4 [@media(max-height:700px)]:pt-5" style={card}>
            <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: colors.accent }}>{say(design.eyebrow)}</p>
            <h1 className="mt-3 text-5xl leading-tight sm:text-7xl [@media(max-height:700px)]:mt-1 [@media(max-height:700px)]:text-4xl" style={script}>{couple}</h1>
            <Divider color={colors.accent} />
            <p className="mt-3 text-xs uppercase tracking-[0.2em]">{date(data.weddingDate)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.start();
              setOpened(true);
            }}
            className={`${button} animate-pulse motion-reduce:animate-none`}
            style={filled}
          >
            {say(design.openLabel)}
          </button>
        </section>
      ) : (
        <section className={`absolute inset-x-0 bottom-0 z-10 flex ${design.photos ? "max-h-[70%]" : "max-h-[64%]"} flex-col items-center px-3 pb-24 sm:max-h-[calc(100%-5.25rem)]`}>
          <div className="min-h-0 w-full max-w-xl overflow-y-auto rounded-3xl border px-5 py-5 text-center backdrop-blur-md" style={card} aria-live="polite">
            <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: colors.accent }}>
              {label} · {current + 1} {text.of} {chapters.length}
            </p>

            {chapter.kind === "welcome" && (
              <>
                <h2 className="mt-2 text-4xl leading-tight sm:text-5xl" style={script}>{couple}</h2>
                <Divider color={colors.accent} />
                {(data.brideParents || data.groomParents) && (
                  <p className="mt-2 text-xs opacity-75">{[data.brideParents, data.groomParents].filter(Boolean).join("  ·  ")}</p>
                )}
                <p className="mt-3 text-sm opacity-90">{data.invitationLine}</p>
                <p className="mt-3 font-serif text-lg" style={{ color: colors.accent }}>{date(data.weddingDate)}</p>
              </>
            )}

            {chapter.kind === "story" && (
              <p className="mt-3 text-sm leading-relaxed opacity-90">{[data.coupleBio, data.loveStory].filter(Boolean).join(" ")}</p>
            )}

            {event && (
              <>
                {design.photos && data.gallery?.length > 0 && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.gallery[chapter.event! % data.gallery.length].url}
                    alt={couple}
                    className="mx-auto mt-2 h-20 w-16 object-cover"
                    style={{ ...FRAMES[chapter.event! % FRAMES.length], boxShadow: `0 0 0 2px ${colors.accent}` }}
                  />
                )}
                <h2 className="mt-2 text-4xl leading-tight" style={script}>{eventName}</h2>
                <Divider color={colors.accent} />
                <p className="mt-2 text-sm" style={{ color: colors.accent }}>
                  {date(event.date)}
                  {event.time ? ` · ${event.time}` : ""}
                </p>
                <p className="mt-1 text-sm">{event.venue || data.venueName}</p>
                {event.dressCode && <p className="mt-1 text-xs opacity-75">{text.dress}: {event.dressCode}</p>}
                {event.description && <p className="mt-2 text-sm opacity-90">{event.description}</p>}
                {(event.mapLink || data.mapLink) && (
                  <a href={event.mapLink || data.mapLink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs underline underline-offset-4">
                    {text.maps}
                  </a>
                )}
              </>
            )}

            {chapter.kind === "gallery" && (
              <ul className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2">
                {data.gallery.map((photo) => (
                  <li key={photo.id} className="w-40 shrink-0 snap-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={photo.caption || couple} loading="lazy" className="h-52 w-40 rounded-t-full border-2 object-cover" style={{ borderColor: colors.accent }} />
                    <p className="mt-1 text-xs opacity-75">{photo.caption}</p>
                  </li>
                ))}
              </ul>
            )}

            {chapter.kind === "rsvp" && (
              <div className="mt-3 rounded-2xl bg-[#fff6e3] p-3 text-left text-[#3a1f14]">
                <p className="mb-2 text-center text-sm">
                  {data.venueName}
                  {data.venueAddress ? ` · ${data.venueAddress}` : ""}
                </p>
                <RsvpForm
                  lang={hindi ? "hi" : "en"}
                  weddingId={weddingId}
                  slug={slug}
                  theme={THEMES[design.themeId]}
                  whatsappNumber={data.whatsappNumber}
                  events={data.events}
                />
              </div>
            )}
          </div>

          <nav className="mt-3 flex shrink-0 gap-3" aria-label="Invitation chapters">
            <button type="button" onClick={() => next(current - 1)} disabled={current === 0} className={`${button} border`} style={{ ...card, color: colors.ink }}>
              {text.back}
            </button>
            <button type="button" onClick={() => next(current + 1)} disabled={current === chapters.length - 1} className={button} style={filled}>
              {say(design.nextLabel)}
            </button>
          </nav>
        </section>
      )}
    </main>
  );
}

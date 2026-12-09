"use client";

import "./envelope.css";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useInvite, useMusic } from "@/lib/invite";
import { sanitizeGuestName } from "@/lib/invite/guest";
import {
  scheduleEnvelopeCuePreload,
  startEnvelopeOpenCue,
  unlockBackgroundMusicInGesture,
} from "@/lib/invite/sound";
import type { TemplateConfig } from "@/templates/engine/schema";

const SESSION_KEY = "kalash-royal-temple-envelope-opened";
const DEFAULT_PAPER = "/templates/royal-temple/ui/envelope-paper.avif";
const DEFAULT_PAPER_WEBP = "/templates/royal-temple/ui/envelope-paper.webp";
const DEFAULT_OPEN_CUE = "/templates/royal-temple/audio/envelope-open.mp3";
const DEFAULT_GANESH = "/templates/royal-temple/layers/s3-ganesh-lineart.svg";

const DUST_MOTES = [
  { x: "12%", y: "18%", dx: "10px", dy: "-20px", dur: "6.5s", delay: "0.1s" },
  { x: "84%", y: "15%", dx: "-12px", dy: "-18px", dur: "7.2s", delay: "0.7s" },
  { x: "22%", y: "44%", dx: "14px", dy: "-24px", dur: "8.0s", delay: "1.3s" },
  { x: "78%", y: "48%", dx: "-14px", dy: "-16px", dur: "6.8s", delay: "0.4s" },
  { x: "16%", y: "74%", dx: "10px", dy: "-22px", dur: "7.4s", delay: "1.1s" },
  { x: "88%", y: "78%", dx: "-10px", dy: "-24px", dur: "6.2s", delay: "0.3s" },
  { x: "38%", y: "10%", dx: "8px", dy: "-16px", dur: "7.8s", delay: "1.6s" },
  { x: "64%", y: "12%", dx: "-8px", dy: "-20px", dur: "7.0s", delay: "0.9s" },
  { x: "45%", y: "88%", dx: "12px", dy: "-24px", dur: "6.6s", delay: "0.5s" },
  { x: "56%", y: "86%", dx: "-12px", dy: "-18px", dur: "7.5s", delay: "1.4s" },
  { x: "8%", y: "58%", dx: "12px", dy: "-15px", dur: "8.2s", delay: "0.8s" },
  { x: "92%", y: "34%", dx: "-11px", dy: "-20px", dur: "7.1s", delay: "1.9s" },
];

const PETALS = Array.from({ length: 16 }, (_, idx) => {
  const angle = -70 + (idx / 15) * 140;
  const dist = 95 + (idx % 4) * 38;
  return {
    id: idx,
    dx: `${Math.round(Math.sin((angle * Math.PI) / 180) * dist)}px`,
    dy: `${-Math.round(Math.cos((angle * Math.PI) / 180) * dist * 1.15)}px`,
    rot: -110 + idx * 17,
    color: idx % 3 === 0 ? "#E06D7A" : idx % 3 === 1 ? "#F2C45A" : "#FCE6A6",
  };
});

function formatDisplayDate(iso: string, lang: "en" | "hi"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function monogramInitial(name: string): string {
  const ch = name.trim().charAt(0);
  return ch ? ch.toUpperCase() : "ॐ";
}

export function Envelope({
  opening,
  children,
}: {
  opening?: TemplateConfig["opening"];
  children: ReactNode;
}) {
  const { wedding, guest, lang, preview } = useInvite();
  const music = useMusic();
  const titleId = useId();

  const paperAvif = opening?.assets.paperTexture || DEFAULT_PAPER;
  const openCue = opening?.cues.open || DEFAULT_OPEN_CUE;
  const ganeshSvg = opening?.assets.ganeshSvg || DEFAULT_GANESH;

  const [mode, setMode] = useState<"sealed" | "opening" | "done">(
    preview ? "done" : "sealed",
  );
  const [guestName, setGuestName] = useState("");
  const [hintVisible, setHintVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [repeatVisit, setRepeatVisit] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const sealLeftRef = useRef<HTMLDivElement | null>(null);
  const sealRightRef = useRef<HTMLDivElement | null>(null);
  const slitRef = useRef<HTMLDivElement | null>(null);
  const raysRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const letterNamesRef = useRef<HTMLParagraphElement | null>(null);
  const pocketRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const petalsRef = useRef<HTMLDivElement | null>(null);

  const dragStartY = useRef<number | null>(null);
  const dragProgress = useRef(0);
  const startedRef = useRef(false);
  const doneTimerRef = useRef<number | null>(null);

  const groom = wedding.data.groomName;
  const bride = wedding.data.brideName;
  const formattedDate = useMemo(
    () => formatDisplayDate(wedding.data.weddingDate, lang),
    [lang, wedding.data.weddingDate],
  );

  // Warm ONLY envelope-open.mp3 after first paint; lock page scroll while sealed.
  useEffect(() => {
    if (preview) {
      setMode("done");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduceMotion(reduced);

    try {
      const params = new URLSearchParams(window.location.search);
      const rawGuest = sanitizeGuestName(params.get("to") || guest?.name);
      if (rawGuest) setGuestName(rawGuest);
      if (params.get("replay") !== "1" && window.sessionStorage.getItem(SESSION_KEY) === "1") {
        setRepeatVisit(true);
      }
    } catch {
      /* ignore private storage */
    }

    scheduleEnvelopeCuePreload(openCue);
    const idleWarm = window.setTimeout(() => {
      void import("gsap").catch(() => undefined);
    }, 900);
    const hintTimer = window.setTimeout(() => setHintVisible(true), 600);

    return () => {
      window.clearTimeout(idleWarm);
      window.clearTimeout(hintTimer);
    };
  }, [guest?.name, openCue, preview]);

  // Lock body scroll while envelope overlay is mounted
  useEffect(() => {
    if (preview || mode === "done") return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.dataset.inviteLocked = "1";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      delete document.body.dataset.inviteLocked;
    };
  }, [mode, preview]);

  const finishOpening = useCallback(() => {
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
    setMode("done");
    window.dispatchEvent(new Event("kalash:envelope-done"));
  }, []);

  const triggerAudioOnGesture = useCallback(
    (muted: boolean) => {
      if (muted) return;
      startEnvelopeOpenCue(openCue, false);
      // Respect prior explicit mute choice ("0"); otherwise start music at 0 and ramp at 2.60s.
      let explicitlyDeclined = false;
      try {
        explicitlyDeclined =
          window.localStorage.getItem(`kalash-music-consent-${wedding.id}`) === "0";
      } catch {
        /* ignore */
      }
      if (!explicitlyDeclined) {
        void music.enable();
        unlockBackgroundMusicInGesture({ rampDelayMs: 2600, rampDurationMs: 2000 });
      }
    },
    [music, openCue, wedding.id],
  );

  const runOpenSequence = useCallback(
    async (opts?: { isSkip?: boolean; autoSilent?: boolean }) => {
      if (startedRef.current || mode === "done") return;
      startedRef.current = true;
      setMode("opening");
      window.dispatchEvent(new Event("kalash:envelope-opening"));

      const muted = Boolean(reduceMotion || opts?.isSkip || opts?.autoSilent);
      if (!opts?.autoSilent) {
        triggerAudioOnGesture(muted);
      }

      const fastScale = opts?.isSkip ? 0.14 : repeatVisit ? 1.2 / 2.85 : 1;

      if (reduceMotion || opts?.isSkip) {
        const ms = reduceMotion ? 360 : 280;
        if (stageRef.current) {
          stageRef.current.style.transition = `opacity ${ms}ms ease`;
          stageRef.current.style.opacity = "0";
        }
        doneTimerRef.current = window.setTimeout(finishOpening, ms);
        return;
      }

      // Lazy-load GSAP so first paint stays minimal (LCP <= 1.5s, TBT < 150ms)
      const { default: gsap } = await import("gsap");
      const dur = (sec: number) => Math.max(0.08, sec * fastScale);

      const tl = gsap.timeline({
        onComplete: finishOpening,
      });

      // 0.00–0.35s: seal trembles & cracks along center line
      if (sealLeftRef.current && sealRightRef.current) {
        tl.to(sealRef.current, { keyframes: [{ rotation: -2.2 }, { rotation: 2.2 }, { rotation: 0 }], duration: dur(0.14) }, 0)
          .to(
            sealLeftRef.current,
            { x: -18, y: -8, rotation: -24, opacity: 0, scale: 0.9, duration: dur(0.32), ease: "power2.out" },
            dur(0.1),
          )
          .to(
            sealRightRef.current,
            { x: 18, y: 10, rotation: 24, opacity: 0, scale: 0.9, duration: dur(0.32), ease: "power2.out" },
            dur(0.1),
          );
      }

      // 0.35–1.10s: top flap rotates back + slit light blooms
      if (flapRef.current) {
        tl.to(
          flapRef.current,
          { rotateX: -180, duration: dur(0.75), ease: "power3.inOut" },
          dur(0.35),
        ).set(flapRef.current, { zIndex: 1 }, dur(0.72));
      }
      if (slitRef.current) {
        tl.to(slitRef.current, { opacity: 0.95, scale: 1.12, duration: dur(0.45), ease: "power2.out" }, dur(0.42))
          .to(slitRef.current, { opacity: 0, duration: dur(0.45) }, dur(1.05));
      }

      // 0.95–1.95s: cream letter slides smoothly upward out & blooms forward, petals float
      if (raysRef.current) {
        tl.to(raysRef.current, { opacity: 0.85, duration: dur(0.5), ease: "power2.out" }, dur(0.92));
      }
      if (petalsRef.current) {
        const items = petalsRef.current.querySelectorAll<HTMLElement>("[data-petal]");
        items.forEach((el, idx) => {
          tl.fromTo(
            el,
            { x: 0, y: 0, rotation: 0, opacity: 0, scale: 0.5 },
            {
              x: el.dataset.dx || "0px",
              y: el.dataset.dy || "-90px",
              rotation: Number(el.dataset.rot || 45),
              opacity: 0.9,
              scale: 1,
              duration: dur(0.95),
              ease: "power2.out",
            },
            dur(0.92 + (idx % 4) * 0.04),
          ).to(el, { opacity: 0, duration: dur(0.35) }, dur(1.85));
        });
      }
      if (letterRef.current) {
        tl.to(
          letterRef.current,
          { yPercent: -14, scale: 1.05, duration: dur(0.85), ease: "power3.out" },
          dur(0.95),
        );
      }
      if (pocketRef.current) {
        tl.to(
          pocketRef.current,
          { yPercent: 58, opacity: 0, duration: dur(0.72), ease: "power2.in" },
          dur(1.22),
        );
      }

      // 1.95–2.60s: shared-element continuity move toward ApproachScene hero h1 + veil bloom
      const heroH1 = document.querySelector<HTMLElement>('[data-scene="approach"] h1');
      if (letterNamesRef.current && heroH1) {
        const fromRect = letterNamesRef.current.getBoundingClientRect();
        const toRect = heroH1.getBoundingClientRect();
        if (toRect.width > 0 && fromRect.width > 0) {
          const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
          const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
          tl.to(
            letterNamesRef.current,
            { x: dx * 0.35, y: dy * 0.35, scale: 1.08, duration: dur(0.58), ease: "power2.inOut" },
            dur(1.92),
          );
        }
      }
      if (veilRef.current) {
        tl.to(veilRef.current, { opacity: 1, duration: dur(0.5), ease: "power2.inOut" }, dur(2.05));
      }

      // 2.60–2.85s: reveal ApproachScene seamlessly
      if (stageRef.current) {
        tl.to(stageRef.current, { opacity: 0, duration: dur(0.28), ease: "power2.out" }, dur(2.58));
      }
    },
    [finishOpening, mode, reduceMotion, repeatVisit, triggerAudioOnGesture],
  );

  // Repeat session visits automatically glide through the 1.2s fast opening (never stuck)
  useEffect(() => {
    if (!repeatVisit || preview || mode !== "sealed") return;
    const id = window.setTimeout(() => {
      void runOpenSequence({ autoSilent: true });
    }, 120);
    return () => window.clearTimeout(id);
  }, [mode, preview, repeatVisit, runOpenSequence]);

  useEffect(() => {
    if (mode === "done" || preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        void runOpenSequence({ isSkip: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, preview, runOpenSequence]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== "sealed" || startedRef.current) return;
    dragStartY.current = e.clientY;
    dragProgress.current = 0;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null || startedRef.current || reduceMotion) return;
    const dy = e.clientY - dragStartY.current;
    if (dy < -6) {
      const p = Math.min(0.35, Math.abs(dy) / 220);
      dragProgress.current = p;
      if (flapRef.current) {
        flapRef.current.style.transform = `rotateX(${-p * 42}deg)`;
      }
      if (slitRef.current) {
        slitRef.current.style.opacity = String(p * 2.1);
      }
      if (sealRef.current) {
        sealRef.current.style.transform = `translateY(${-p * 12}px) scale(${1 + p * 0.14})`;
      }
    }
  };

  const onPointerUp = () => {
    if (dragStartY.current === null || startedRef.current) return;
    const p = dragProgress.current;
    dragStartY.current = null;
    dragProgress.current = 0;
    if (p > 0.25) {
      void runOpenSequence();
      return;
    }
    if (p > 0.04 && flapRef.current && slitRef.current && sealRef.current) {
      flapRef.current.style.transform = "rotateX(0deg)";
      slitRef.current.style.opacity = "0";
      sealRef.current.style.transform = "";
    }
  };

  const handleCardTap = () => {
    if (startedRef.current || mode !== "sealed") return;
    void runOpenSequence();
  };

  const coupleTitle = `${groom} & ${bride}`;
  const isHi = lang === "hi";
  const shubhLabel = isHi ? "॥ श्री गणेशाय नमः ॥" : "॥ श्री गणेशाय नमः ॥";
  const headingLabel = isHi ? "शुभ विवाह" : "Shubh Vivah";
  const tapLabel = isHi ? "निमंत्रण खोलने के लिए मोहर स्पर्श करें" : "Tap the seal to open";
  const skipLabel = isHi ? "छोड़ें ›" : "Skip ›";
  const guestLine = guestName
    ? isHi
      ? `${guestName} एवं परिवार के लिए`
      : `For ${guestName}`
    : isHi
      ? "स्नेहमयी आमंत्रण"
      : "With warmth & blessings";

  return (
    <div className="relative">
      {mode !== "done" && (
        <div
          ref={stageRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-envelope-overlay="1"
          className="kl-env-stage"
        >
          {/* Layer 1: Backdrop geometric mandala SVG + dust motes */}
          <div aria-hidden className="kl-env-backdrop-veil flex items-center justify-center">
            <svg viewBox="0 0 400 400" className="h-[min(92vw,720px)] w-[min(92vw,720px)]" fill="none">
              <circle cx="200" cy="200" r="180" stroke="#F2C45A" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="200" cy="200" r="136" stroke="#F2C45A" strokeWidth="1.2" />
              <circle cx="200" cy="200" r="92" stroke="#F2C45A" strokeWidth="1" strokeDasharray="2 5" />
              <circle cx="200" cy="200" r="48" stroke="#F2C45A" strokeWidth="1.2" />
              <polygon points="200,18 232,140 382,200 232,260 200,382 168,260 18,200 168,140" stroke="#F2C45A" strokeWidth="1" />
              <polygon points="71,71 200,152 329,71 248,200 329,329 200,248 71,329 152,200" stroke="#F2C45A" strokeWidth="1" />
            </svg>
          </div>
          {!reduceMotion &&
            DUST_MOTES.map((m, idx) => (
              <span
                key={idx}
                aria-hidden
                className="kl-env-dust"
                style={
                  {
                    left: m.x,
                    top: m.y,
                    "--dx": m.dx,
                    "--dy": m.dy,
                    "--dur": m.dur,
                    "--delay": m.delay,
                  } as React.CSSProperties
                }
              />
            ))}

          {/* Top-right Skip (>= 44x44px hit target) */}
          <button
            type="button"
            onClick={() => void runOpenSequence({ isSkip: true })}
            className="kl-env-skip"
            data-testid="envelope-skip"
          >
            {skipLabel}
          </button>

          {/* Warm veil for crossfade reveal */}
          <div ref={veilRef} className="kl-env-veil" aria-hidden />

          {/* Physical 9:16 Envelope Card */}
          <div
            ref={cardRef}
            className="kl-env-card"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <button
              type="button"
              onClick={handleCardTap}
              aria-labelledby={titleId}
              className="kl-env-hit"
              data-testid="envelope-open-btn"
            >
              {/* Layer 2: Cotton handmade back + inner maroon paisley liner */}
              <div className="kl-env-back">
                <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                  <source srcSet={paperAvif} type="image/avif" />
                  <source srcSet={DEFAULT_PAPER_WEBP} type="image/webp" />
                  <img
                    src={DEFAULT_PAPER_WEBP}
                    alt=""
                    aria-hidden
                    width={640}
                    height={960}
                    fetchPriority="high"
                    className="h-full w-full object-cover opacity-35"
                  />
                </picture>
                <div className="kl-env-liner" aria-hidden>
                  <svg viewBox="0 0 200 120" className="h-full w-full opacity-25" fill="none">
                    <circle cx="100" cy="60" r="46" stroke="#F2C45A" strokeWidth="0.9" strokeDasharray="3 4" />
                    <circle cx="100" cy="60" r="28" stroke="#F2C45A" strokeWidth="0.8" />
                    <path d="M24 22 C44 10 66 28 50 48 C34 62 18 42 24 22Z" stroke="#F2C45A" strokeWidth="0.8" />
                    <path d="M176 22 C156 10 134 28 150 48 C166 62 182 42 176 22Z" stroke="#F2C45A" strokeWidth="0.8" />
                  </svg>
                </div>
              </div>

              {/* Layer 8a: Light rays & rose petals */}
              <div ref={raysRef} className="kl-env-rays" aria-hidden />
              <div ref={petalsRef} aria-hidden>
                {PETALS.map((p) => (
                  <span
                    key={p.id}
                    data-petal=""
                    data-dx={p.dx}
                    data-dy={p.dy}
                    data-rot={p.rot}
                    className="kl-env-petal"
                    style={{ background: p.color }}
                  />
                ))}
              </div>

              {/* Layer 3: Cream deckled-edge letter card */}
              <div ref={letterRef} className="kl-env-letter">
                <div className="kl-env-letter-frame" aria-hidden />
                <Image
                  src={ganeshSvg}
                  alt=""
                  aria-hidden
                  width={54}
                  height={80}
                  unoptimized
                  className="mb-2 h-[12cqw] max-h-14 w-auto opacity-85"
                />
                <p
                  className="text-center font-medium text-[#7A1F2B]"
                  style={{
                    fontFamily: "var(--font-tiro), serif",
                    fontSize: "clamp(13px, 3.6cqw, 16px)",
                    lineHeight: 1.35,
                  }}
                >
                  {shubhLabel}
                </p>
                <p
                  ref={letterNamesRef}
                  className="mt-2 text-center font-semibold tracking-tight text-[#2B1410]"
                  style={{
                    fontFamily: "var(--font-cormorant), serif",
                    fontSize: "clamp(24px, 7.2cqw, 34px)",
                    lineHeight: 1.15,
                    textWrap: "balance",
                  }}
                >
                  {coupleTitle}
                </p>
                <p
                  className="mt-2 text-center text-[#5A2D24]"
                  style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "clamp(13px, 3.4cqw, 15px)",
                  }}
                >
                  {formattedDate}
                  {wedding.data.venueName ? ` · ${wedding.data.venueName}` : ""}
                </p>
              </div>

              {/* Layer 8b: Golden slit glow */}
              <div ref={slitRef} className="kl-env-slit-glow" aria-hidden />

              {/* Layer 4 & 7: Embossed cotton pocket with foil typography */}
              <div ref={pocketRef} className="kl-env-pocket">
                <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                  <source srcSet={paperAvif} type="image/avif" />
                  <source srcSet={DEFAULT_PAPER_WEBP} type="image/webp" />
                  <img
                    src={DEFAULT_PAPER_WEBP}
                    alt=""
                    aria-hidden
                    width={640}
                    height={560}
                    className="h-full w-full object-cover opacity-30"
                  />
                </picture>
                <div className="kl-env-pocket-folds" aria-hidden />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-[4.5%] bottom-[4.5%] top-[24%] rounded-b-xl border border-[#B5812A]/35 border-t-0"
                />

                <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-[10cqw] pt-[30cqw] text-center">
                  <p
                    className="kl-env-foil font-semibold"
                    style={{
                      fontFamily: isHi ? "var(--font-tiro), serif" : "var(--font-cormorant), serif",
                      fontSize: "clamp(16px, 4.6cqw, 22px)",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {headingLabel}
                  </p>

                  <h2
                    id={titleId}
                    className="mt-1.5 font-semibold text-[#2B1410]"
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontSize: "clamp(26px, 8.2cqw, 38px)",
                      lineHeight: 1.14,
                      textWrap: "balance",
                    }}
                  >
                    {coupleTitle}
                  </h2>

                  <p
                    className="mt-2 text-[#5E2822]"
                    style={{
                      fontFamily: isHi
                        ? "var(--font-tiro), serif"
                        : "var(--font-pinyon), var(--font-cormorant), cursive",
                      fontSize: isHi ? "clamp(16px, 4.4cqw, 20px)" : "clamp(21px, 6.2cqw, 28px)",
                      lineHeight: 1.28,
                      textWrap: "balance",
                    }}
                  >
                    {guestLine}
                  </p>

                  <span
                    className="mt-4 inline-flex min-h-[34px] items-center rounded-full border border-[#8E5D1A]/40 bg-[#FFF8EB]/75 px-4 py-1 font-medium tracking-wide text-[#5C241E] shadow-sm transition-opacity duration-500"
                    style={{
                      fontFamily: "var(--font-jost), system-ui, sans-serif",
                      fontSize: "clamp(13px, 3.4cqw, 15px)",
                      opacity: hintVisible ? 1 : 0,
                    }}
                  >
                    {tapLabel}
                  </span>
                </div>
              </div>

              {/* Layer 5: Top pointed hinged flap with gold filigree crest */}
              <div ref={flapRef} className="kl-env-flap-wrap" aria-hidden>
                <div className="kl-env-flap-face">
                  <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                    <source srcSet={paperAvif} type="image/avif" />
                    <source srcSet={DEFAULT_PAPER_WEBP} type="image/webp" />
                    <img
                      src={DEFAULT_PAPER_WEBP}
                      alt=""
                      width={640}
                      height={480}
                      className="h-full w-full object-cover opacity-30"
                    />
                  </picture>
                  <div className="relative z-10 flex h-full flex-col items-center justify-center pb-[12cqw]">
                    <p
                      className="text-center font-medium text-[#7A4B14]"
                      style={{
                        fontFamily: "var(--font-tiro), serif",
                        fontSize: "clamp(13px, 3.3cqw, 15px)",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {shubhLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Layer 6: Split two-half 3D maroon wax seal with antique gold initials */}
              <div ref={sealRef} className="kl-env-seal" aria-hidden>
                {!reduceMotion && <span className="kl-env-seal-ring" />}
                <div ref={sealLeftRef} className="absolute inset-0" style={{ clipPath: "inset(0 50% 0 0)" }}>
                  <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
                    <defs>
                      <radialGradient id="klWaxGradL" cx="38%" cy="32%" r="68%">
                        <stop offset="0%" stopColor="#9C2636" />
                        <stop offset="60%" stopColor="#721422" />
                        <stop offset="100%" stopColor="#480912" />
                      </radialGradient>
                    </defs>
                    <path
                      d="M50 5 C61 4 71 9 79 15 C88 23 94 34 95 47 C96 60 90 72 82 82 C73 91 61 96 49 95 C37 94 24 90 16 80 C8 70 4 58 5 45 C6 33 11 21 20 13 C29 6 39 6 50 5 Z"
                      fill="url(#klWaxGradL)"
                    />
                    <circle cx="50" cy="50" r="33" fill="none" stroke="#E7C266" strokeWidth="1.8" strokeOpacity="0.85" />
                  </svg>
                </div>
                <div ref={sealRightRef} className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }}>
                  <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
                    <defs>
                      <radialGradient id="klWaxGradR" cx="38%" cy="32%" r="68%">
                        <stop offset="0%" stopColor="#9C2636" />
                        <stop offset="60%" stopColor="#721422" />
                        <stop offset="100%" stopColor="#480912" />
                      </radialGradient>
                    </defs>
                    <path
                      d="M50 5 C61 4 71 9 79 15 C88 23 94 34 95 47 C96 60 90 72 82 82 C73 91 61 96 49 95 C37 94 24 90 16 80 C8 70 4 58 5 45 C6 33 11 21 20 13 C29 6 39 6 50 5 Z"
                      fill="url(#klWaxGradR)"
                    />
                    <circle cx="50" cy="50" r="33" fill="none" stroke="#E7C266" strokeWidth="1.8" strokeOpacity="0.85" />
                  </svg>
                </div>
                <span
                  className="relative z-10 select-none font-semibold tracking-wider text-[#F4D584]"
                  style={{
                    fontFamily: "var(--font-cormorant), serif",
                    fontSize: "clamp(16px, 4.6cqw, 22px)",
                    textShadow: "0 1px 2px rgba(24,4,8,0.8)",
                  }}
                >
                  {monogramInitial(groom)}·{monogramInitial(bride)}
                </span>
              </div>
            </button>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

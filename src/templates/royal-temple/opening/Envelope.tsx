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
const UI_BASE = "/templates/royal-temple/ui";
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

  const openCue = opening?.cues.open || DEFAULT_OPEN_CUE;
  const ganeshSvg = opening?.assets.ganeshSvg || DEFAULT_GANESH;

  const [mode, setMode] = useState<"sealed" | "opening" | "done">(
    preview ? "done" : "sealed",
  );
  const [guestName, setGuestName] = useState("");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [repeatVisit, setRepeatVisit] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closedFaceRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const sealLeftRef = useRef<HTMLDivElement | null>(null);
  const sealRightRef = useRef<HTMLDivElement | null>(null);
  const slitRef = useRef<HTMLDivElement | null>(null);
  const raysRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const letterNamesRef = useRef<HTMLParagraphElement | null>(null);
  const pocketRef = useRef<HTMLDivElement | null>(null);
  const promptRef = useRef<HTMLParagraphElement | null>(null);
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

    return () => {
      window.clearTimeout(idleWarm);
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

      // 0.00–0.35s: seal trembles & cracks along center line; prompt fades
      if (promptRef.current) {
        tl.to(promptRef.current, { opacity: 0, y: 6, duration: dur(0.22), ease: "power2.out" }, 0);
      }
      if (sealLeftRef.current && sealRightRef.current) {
        tl.to(sealRef.current, { keyframes: [{ rotation: -2.2 }, { rotation: 2.2 }, { rotation: 0 }], duration: dur(0.14) }, 0)
          .to(
            sealLeftRef.current,
            { x: -24, y: -10, rotation: -26, opacity: 0, scale: 0.9, duration: dur(0.32), ease: "power2.out" },
            dur(0.1),
          )
          .to(
            sealRightRef.current,
            { x: 24, y: 12, rotation: 26, opacity: 0, scale: 0.9, duration: dur(0.32), ease: "power2.out" },
            dur(0.1),
          );
      }
      if (closedFaceRef.current) {
        tl.to(closedFaceRef.current, { opacity: 0, duration: dur(0.18), ease: "power2.out" }, dur(0.24));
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

      // 0.92–1.90s: letter card blooms upward BEFORE/AS pocket slides down (never colliding)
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
      if (pocketRef.current) {
        tl.to(
          pocketRef.current,
          { yPercent: 72, opacity: 0, duration: dur(0.58), ease: "power2.in" },
          dur(0.88),
        );
      }
      if (letterRef.current) {
        tl.to(
          letterRef.current,
          { yPercent: -12, scale: 1.06, duration: dur(0.82), ease: "power3.out" },
          dur(0.94),
        );
      }

      // 1.92–2.62s: Push-in into letter (scale 1.06 -> 1.8) + direct stage opacity fade 1 -> 0 into live hero beneath (no blank cream veil!)
      const heroH1 = document.querySelector<HTMLElement>('[data-scene="approach"] h1');
      if (letterNamesRef.current && heroH1) {
        const fromRect = letterNamesRef.current.getBoundingClientRect();
        const toRect = heroH1.getBoundingClientRect();
        if (toRect.width > 0 && fromRect.width > 0) {
          const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
          const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
          tl.to(
            letterNamesRef.current,
            { x: dx * 0.25, y: dy * 0.25, scale: 1.12, duration: dur(0.6), ease: "power2.inOut" },
            dur(1.92),
          );
        }
      }
      if (letterRef.current) {
        tl.to(
          letterRef.current,
          { scale: 1.8, duration: dur(0.62), ease: "power2.inOut" },
          dur(1.92),
        );
      }
      if (stageRef.current) {
        tl.to(
          stageRef.current,
          { opacity: 0, duration: dur(0.62), ease: "power2.inOut" },
          dur(1.95),
        );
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
    // Open cleanly both on upward swipe (p > 0.20) AND small touch-jitter taps on mobile
    if (p > 0.2 || p <= 0.04) {
      void runOpenSequence();
      return;
    }
    if (flapRef.current && slitRef.current && sealRef.current) {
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
  const shubhLabel = "॥ श्री गणेशाय नमः ॥";
  const headingLabel = isHi ? "शुभ विवाह" : "Shubh Vivah";
  const tapLabel = isHi ? "निमंत्रण खोलने के लिए स्पर्श करें" : "Tap to open your invitation";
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
          {/* Layer 1: Staged maroon silk + carved teak table backdrop with diya glow & marigold petals */}
          <picture className="kl-env-stage-bg">
            <source
              type="image/avif"
              srcSet={`${UI_BASE}/env-stage-390w.avif 390w, ${UI_BASE}/env-stage-828w.avif 828w, ${UI_BASE}/env-stage-1600w.avif 1600w`}
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet={`${UI_BASE}/env-stage-390w.webp 390w, ${UI_BASE}/env-stage-828w.webp 828w, ${UI_BASE}/env-stage-1600w.webp 1600w`}
              sizes="100vw"
            />
            <img
              src={`${UI_BASE}/env-stage-1600w.webp`}
              alt=""
              aria-hidden
              width={1600}
              height={900}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </picture>
          <div className="kl-env-stage-vignette" aria-hidden />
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

          {/* Top-right Skip (>= 44x44px hit target, clear of envelope margins) */}
          <button
            type="button"
            onClick={() => void runOpenSequence({ isSkip: true })}
            className="kl-env-skip"
            data-testid="envelope-skip"
          >
            {skipLabel}
          </button>

          {/* Grounded physical envelope container with soft contact shadow */}
          <div className="kl-env-card-wrap">
            <div className="kl-env-contact-shadow" aria-hidden />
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
                {/* Layer 2: Embossed cotton back + inner maroon gold liner */}
                <div className="kl-env-back">
                  <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                    <source type="image/avif" srcSet={`${UI_BASE}/env-emboss-640w.avif 640w, ${UI_BASE}/env-emboss-1080w.avif 1080w`} sizes="85vw" />
                    <source type="image/webp" srcSet={`${UI_BASE}/env-emboss-640w.webp 640w, ${UI_BASE}/env-emboss-1080w.webp 1080w`} sizes="85vw" />
                    <img
                      src={`${UI_BASE}/env-emboss-640w.webp`}
                      alt=""
                      aria-hidden
                      width={640}
                      height={640}
                      className="h-full w-full object-cover opacity-80"
                    />
                  </picture>
                  <div className="kl-env-liner" aria-hidden>
                    <svg viewBox="0 0 200 120" className="h-full w-full opacity-35" fill="none">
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

                {/* Layer 3: Filled embossed deckled letter card inside */}
                <div ref={letterRef} className="kl-env-letter">
                  <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                    <source type="image/avif" srcSet={`${UI_BASE}/env-emboss-640w.avif 640w, ${UI_BASE}/env-emboss-1080w.avif 1080w`} sizes="80vw" />
                    <source type="image/webp" srcSet={`${UI_BASE}/env-emboss-640w.webp 640w, ${UI_BASE}/env-emboss-1080w.webp 1080w`} sizes="80vw" />
                    <img
                      src={`${UI_BASE}/env-emboss-640w.webp`}
                      alt=""
                      aria-hidden
                      width={640}
                      height={640}
                      className="h-full w-full object-cover opacity-55"
                    />
                  </picture>
                  <div className="kl-env-letter-frame" aria-hidden />
                  <Image
                    src={ganeshSvg}
                    alt=""
                    aria-hidden
                    width={56}
                    height={80}
                    unoptimized
                    className="relative z-10 mb-2 h-[14%] max-h-14 w-auto opacity-90"
                  />
                  <p
                    className="relative z-10 text-center font-medium text-[#7A1F2B]"
                    style={{
                      fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                      fontSize: "clamp(13px, 3cqw, 16px)",
                      lineHeight: 1.4,
                    }}
                  >
                    {shubhLabel}
                  </p>
                  <span aria-hidden className="relative z-10 my-2 h-px w-16 bg-[#C99A3B]/60" />
                  <p
                    ref={letterNamesRef}
                    className="relative z-10 text-center font-semibold tracking-tight text-[#2B1410]"
                    style={{
                      fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                      fontSize: "clamp(26px, 6.2cqw, 40px)",
                      lineHeight: 1.12,
                      textWrap: "balance",
                    }}
                  >
                    {coupleTitle}
                  </p>
                  <p
                    className="relative z-10 mt-2 text-center font-medium text-[#5A2D24]"
                    style={{
                      fontFamily: "var(--font-jost), var(--font-tiro), sans-serif",
                      fontSize: "clamp(13px, 2.5cqw, 16px)",
                    }}
                  >
                    {formattedDate}
                    {wedding.data.venueName ? ` · ${wedding.data.venueName}` : ""}
                  </p>
                </div>

                {/* Layer 8b: Golden slit glow */}
                <div ref={slitRef} className="kl-env-slit-glow" aria-hidden />

                {/* Layer 4: Openable cotton pocket with visible paper fiber */}
                <div ref={pocketRef} className="kl-env-pocket" aria-hidden>
                  <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                    <source type="image/avif" srcSet={`${UI_BASE}/env-emboss-640w.avif 640w, ${UI_BASE}/env-emboss-1080w.avif 1080w`} sizes="80vw" />
                    <source type="image/webp" srcSet={`${UI_BASE}/env-emboss-640w.webp 640w, ${UI_BASE}/env-emboss-1080w.webp 1080w`} sizes="80vw" />
                    <img
                      src={`${UI_BASE}/env-emboss-640w.webp`}
                      alt=""
                      width={640}
                      height={640}
                      className="h-full w-full object-cover opacity-75"
                    />
                  </picture>
                  <div
                    className="pointer-events-none absolute inset-x-[4.5%] bottom-[4.5%] top-[24%] rounded-b-lg border border-[#B5812A]/45 border-t-0"
                  />
                </div>

                {/* Layer 5: Openable pointed hinged flap with inner maroon/gold liner back */}
                <div ref={flapRef} className="kl-env-flap-wrap" aria-hidden>
                  <div className="kl-env-flap-inner" />
                  <div className="kl-env-flap-face">
                    <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                      <source type="image/avif" srcSet={`${UI_BASE}/env-emboss-640w.avif 640w, ${UI_BASE}/env-emboss-1080w.avif 1080w`} sizes="80vw" />
                      <source type="image/webp" srcSet={`${UI_BASE}/env-emboss-640w.webp 640w, ${UI_BASE}/env-emboss-1080w.webp 1080w`} sizes="80vw" />
                      <img
                        src={`${UI_BASE}/env-emboss-640w.webp`}
                        alt=""
                        width={640}
                        height={480}
                        className="h-full w-full object-cover opacity-80"
                      />
                    </picture>
                  </div>
                </div>

                {/* Layer 5b: REAL deckled cotton-rag closed envelope photographic shell + live gold foil typography */}
                <div ref={closedFaceRef} className="kl-env-closed">
                  <picture className="pointer-events-none block h-full w-full">
                    <source
                      media="(min-width: 768px)"
                      type="image/avif"
                      srcSet={`${UI_BASE}/env-desk-828w.avif 828w, ${UI_BASE}/env-desk-1600w.avif 1600w`}
                      sizes="65vh"
                    />
                    <source
                      media="(min-width: 768px)"
                      type="image/webp"
                      srcSet={`${UI_BASE}/env-desk-828w.webp 828w, ${UI_BASE}/env-desk-1600w.webp 1600w`}
                      sizes="65vh"
                    />
                    <source
                      type="image/avif"
                      srcSet={`${UI_BASE}/env-mob-390w.avif 390w, ${UI_BASE}/env-mob-828w.avif 828w`}
                      sizes="90vw"
                    />
                    <source
                      type="image/webp"
                      srcSet={`${UI_BASE}/env-mob-390w.webp 390w, ${UI_BASE}/env-mob-828w.webp 828w`}
                      sizes="90vw"
                    />
                    <img
                      src={`${UI_BASE}/env-desk-828w.webp`}
                      alt=""
                      aria-hidden
                      width={829}
                      height={600}
                      fetchPriority="high"
                      className="h-full w-full object-contain"
                    />
                  </picture>

                  {/* Top flap sacred blessing text */}
                  <p
                    className="pointer-events-none absolute inset-x-0 top-[14%] z-10 text-center font-medium text-[#7A4B14] md:top-[17%]"
                    style={{
                      fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                      fontSize: "clamp(13px, 2.4cqw, 15px)",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {shubhLabel}
                  </p>

                  {/* Bottom pocket live HTML wedding names & guest invocation cleanly below seal */}
                  <div className="pointer-events-none absolute inset-x-[9%] bottom-[8%] top-[56%] z-10 flex flex-col items-center justify-center text-center md:bottom-[6%] md:top-[72%]">
                    <p
                      className="kl-env-foil font-semibold"
                      style={{
                        fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                        fontSize: "clamp(14px, 2.5cqw, 18px)",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {headingLabel}
                    </p>

                    <h2
                      id={titleId}
                      className="mt-1 font-semibold text-[#2B1410]"
                      style={{
                        fontFamily: "var(--font-cormorant), var(--font-tiro), serif",
                        fontSize: "clamp(24px, 4.6cqw, 34px)",
                        lineHeight: 1.08,
                        textWrap: "balance",
                      }}
                    >
                      {coupleTitle}
                    </h2>

                    <p
                      className="mt-1 text-[#5E2822]"
                      style={{
                        fontFamily: isHi
                          ? "var(--font-tiro), serif"
                          : "var(--font-pinyon), var(--font-cormorant), cursive",
                        fontSize: isHi ? "clamp(15px, 2.6cqw, 18px)" : "clamp(20px, 3.8cqw, 26px)",
                        lineHeight: 1.2,
                        textWrap: "balance",
                      }}
                    >
                      {guestLine}
                    </p>
                  </div>
                </div>

                {/* Layer 6: Split 3D crimson wax seal photograph (>=120px desk / >=96px mob) */}
                <div ref={sealRef} className="kl-env-seal" aria-hidden>
                  {!reduceMotion && <span className="kl-env-seal-ring" />}
                  <div ref={sealLeftRef} className="absolute inset-0" style={{ clipPath: "inset(0 50% 0 0)" }}>
                    <picture className="block h-full w-full">
                      <source type="image/avif" srcSet={`${UI_BASE}/env-wax-seal-256w.avif 256w, ${UI_BASE}/env-wax-seal-512w.avif 512w`} sizes="128px" />
                      <source type="image/webp" srcSet={`${UI_BASE}/env-wax-seal-256w.webp 256w, ${UI_BASE}/env-wax-seal-512w.webp 512w`} sizes="128px" />
                      <img src={`${UI_BASE}/env-wax-seal-256w.webp`} alt="" width={256} height={256} className="h-full w-full object-contain drop-shadow-md" />
                    </picture>
                    <span
                      className="pointer-events-none absolute inset-0 flex items-center justify-center select-none font-semibold tracking-wider text-[#F4D584]"
                      style={{
                        fontFamily: "var(--font-cormorant), serif",
                        fontSize: "clamp(20px, 3.6cqw, 28px)",
                        textShadow: "0 1px 3px rgba(24,4,8,0.9)",
                      }}
                    >
                      {monogramInitial(groom)}·{monogramInitial(bride)}
                    </span>
                  </div>
                  <div ref={sealRightRef} className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }}>
                    <picture className="block h-full w-full">
                      <source type="image/avif" srcSet={`${UI_BASE}/env-wax-seal-256w.avif 256w, ${UI_BASE}/env-wax-seal-512w.avif 512w`} sizes="128px" />
                      <source type="image/webp" srcSet={`${UI_BASE}/env-wax-seal-256w.webp 256w, ${UI_BASE}/env-wax-seal-512w.webp 512w`} sizes="128px" />
                      <img src={`${UI_BASE}/env-wax-seal-256w.webp`} alt="" width={256} height={256} className="h-full w-full object-contain drop-shadow-md" />
                    </picture>
                    <span
                      className="pointer-events-none absolute inset-0 flex items-center justify-center select-none font-semibold tracking-wider text-[#F4D584]"
                      style={{
                        fontFamily: "var(--font-cormorant), serif",
                        fontSize: "clamp(20px, 3.6cqw, 28px)",
                        textShadow: "0 1px 3px rgba(24,4,8,0.9)",
                      }}
                    >
                      {monogramInitial(groom)}·{monogramInitial(bride)}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <p ref={promptRef} className="kl-env-prompt">
            {tapLabel}
          </p>
        </div>
      )}
      {children}
    </div>
  );
}

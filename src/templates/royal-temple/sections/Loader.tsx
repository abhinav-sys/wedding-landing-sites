"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useInvite, useMusic } from "@/lib/invite";
import { sanitizeGuestName } from "@/lib/invite/guest";

const RT = "/templates/royal-temple";
const SESSION_KEY = "kalash-royal-temple-darshan-end";
/** Wait only for hero sky + temple plates (already preloaded in <head>). */
const HERO_ASSETS_MOBILE = [
  `${RT}/scenes/s1-sky-m-640w.avif`,
  `${RT}/layers/s1-temple-540w.avif`,
];
const HERO_ASSETS_DESKTOP = [
  `${RT}/scenes/s1-sky-1080w.avif`,
  `${RT}/layers/s1-temple-820w.avif`,
];

/** M00 loader — sole intro gate; hydration-safe session resume. Skipped in editor preview. */
export function Loader({ children }: { children: ReactNode }) {
  const { t, guest, preview } = useInvite();
  const music = useMusic();
  const labelId = useId();
  const [mode, setMode] = useState<"idle" | "ready" | "exiting" | "done">(
    preview ? "done" : "idle",
  );
  const [pct, setPct] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [reduce, setReduce] = useState(false);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (preview) {
      setMode("done");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(reduced);
    if (reduced) {
      setMode("done");
      return;
    }
    try {
      const params = new URLSearchParams(window.location.search);
      setGuestName(sanitizeGuestName(params.get("to") || guest?.name));
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        setMode("done");
        return;
      }
    } catch {
      /* private */
    }

    const start = performance.now();
    let cancelled = false;
    const heroImgs = Array.from(
      document.querySelectorAll<HTMLImageElement>(
        '[data-cinematic-scene="approach"] img',
      ),
    ).filter(
      (img) =>
        img.src.includes("s1-sky") ||
        img.src.includes("s1-temple") ||
        img.currentSrc?.includes("s1-sky") ||
        img.currentSrc?.includes("s1-temple"),
    );

    const assets = window.innerWidth <= 1200 ? HERO_ASSETS_MOBILE : HERO_ASSETS_DESKTOP;
    const waitHeroImages = heroImgs.length
      ? Promise.all(
          heroImgs.map(
            (img) =>
              new Promise<void>((resolve) => {
                if (img.complete && img.naturalWidth > 0) {
                  resolve();
                  return;
                }
                const done = () => resolve();
                img.addEventListener("load", done, { once: true });
                img.addEventListener("error", done, { once: true });
              }),
          ),
        )
      : Promise.all(
          assets.map(
            (src) =>
              new Promise<void>((resolve) => {
                const img = new window.Image();
                img.onload = () => resolve();
                img.onerror = () => resolve();
                img.src = src;
              }),
          ),
        );

    const preload = Promise.race([
      waitHeroImages,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1600)),
    ]);

    const tick = () => {
      if (cancelled) return;
      const elapsed = performance.now() - start;
      const timePct = Math.min(99, (elapsed / 900) * 100);
      setPct(Math.round(timePct));
      if (elapsed < 1600) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    void preload.then(() => {
      if (cancelled) return;
      const wait = Math.max(0, 200 - (performance.now() - start));
      window.setTimeout(() => {
        if (cancelled) return;
        setPct(100);
        setMode((m) => (m === "done" ? m : "ready"));
      }, wait);
    });

    return () => {
      cancelled = true;
    };
  }, [guest?.name, preview]);

  useEffect(() => {
    if (mode === "ready" && reduce) {
      /* CTA already visible */
    }
    if (mode === "ready") ctaRef.current?.focus();
  }, [mode, reduce]);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private */
    }
    setMode("done");
  }, []);

  const onSkip = useCallback(() => {
    finish();
  }, [finish]);

  const onTap = useCallback(() => {
    if (started.current || preview) return;
    started.current = true;
    try {
      const bell = new Audio(`${RT}/audio/temple-bell.mp3`);
      bell.volume = 0.5;
      void bell.play().catch(() => {});
    } catch {
      /* ignore audio unlock fallback */
    }
    void music.enable();
    if (reduce) {
      finish();
      return;
    }
    setMode("exiting");
    window.setTimeout(finish, 900);
  }, [finish, music, preview, reduce]);

  useEffect(() => {
    if (mode === "done" || mode === "exiting") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, onSkip]);

  const hiLine = guestName
    ? t("rt.loader.guestHi", { guest: guestName })
    : t("rt.loader.guestHiFallback");
  const enLine = guestName
    ? t("rt.loader.guestEn", { guest: guestName })
    : t("rt.loader.guestEnFallback");

  return (
    <div className="relative">
      {mode !== "done" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelId}
          className="fixed inset-0 z-[100]"
          style={{
            height: "100dvh",
            background:
              "linear-gradient(180deg, #140F3F 0%, #2A1A4E 45%, #2A1810 100%)",
            clipPath:
              mode === "exiting" ? "circle(0 at 50% 82%)" : "circle(150% at 50% 82%)",
            transition: reduce ? "opacity .2s" : "clip-path .9s cubic-bezier(.65,0,.35,1)",
            opacity: mode === "exiting" && reduce ? 0 : 1,
          }}
        >
          {/* CSS night field — avoid shipping a full-bleed plate on first load */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-90"
            style={{
              background:
                "radial-gradient(ellipse at 70% 18%, rgba(242,196,90,.18), transparent 42%), linear-gradient(180deg,#140F3F 0%,#2A1A4E 50%,#2A1810 100%)",
            }}
          />
          {/* crescent moon CSS */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              right: 28,
              top: 100,
              width: 36,
              height: 36,
              borderRadius: 999,
              boxShadow: "inset -10px 0 0 0 #F2C45A, 0 0 18px rgba(242,196,90,.45)",
            }}
          />

          <button
            type="button"
            onClick={onSkip}
            className="absolute right-3 top-3 z-10 min-h-11 min-w-11 px-3 text-[13px] text-[rgba(255,242,214,.8)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            {t("rt.loader.skip")}
          </button>

          <div className="relative z-[1] flex h-full flex-col items-center px-6 pt-[80px]">
            <p
              id={labelId}
              className="text-center text-[22px] leading-[1.35] text-[#F2C45A]"
              style={{ fontFamily: "var(--font-tiro), serif" }}
            >
              {hiLine}
            </p>
            <p
              className="mt-2 text-center text-[18px] italic text-[#FFF2D6]"
              style={{ fontFamily: "var(--font-cormorant), serif" }}
            >
              {enLine}
            </p>

            <div className="relative mt-8" style={{ width: 72, height: 88 }}>
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: "-44px",
                  borderRadius: 999,
                  background:
                    "radial-gradient(circle, rgba(242,196,90,.45), transparent 65%)",
                }}
              />
              {/* Inline SVG — motif-kalash.png has an opaque light box. */}
              <svg
                viewBox="0 0 72 88"
                width={72}
                height={88}
                className="relative"
                aria-hidden
              >
                <ellipse cx="36" cy="78" rx="22" ry="6" fill="rgba(242,196,90,.35)" />
                <path
                  d="M22 70c0 8 6 12 14 12s14-4 14-12c0-6-4-10-8-14 6-4 10-10 10-18 0-12-8-20-16-20s-16 8-16 20c0 8 4 14 10 18-4 4-8 8-8 14z"
                  fill="#F2C45A"
                  stroke="#B8801A"
                  strokeWidth="1.2"
                />
                <path
                  d="M28 34c2-8 8-12 8-12s6 4 8 12"
                  fill="none"
                  stroke="#8A5F0E"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="36" cy="18" r="5" fill="#FFF2D6" stroke="#B8801A" strokeWidth="1" />
                <path
                  d="M36 8c4 4 6 8 0 14-6-6-4-10 0-14z"
                  fill="#E8731C"
                  opacity="0.9"
                />
              </svg>
            </div>

            <div className="mt-auto mb-[28%] flex flex-col items-center">
              <div className="relative flex items-end justify-center" style={{ width: 130, height: 100 }} aria-hidden>
                {/* Inline diya — avoid fetching raster art during the loader. */}
                <svg viewBox="0 0 80 90" width={88} height={100} className="rt-diya-flame">
                  <ellipse cx="40" cy="78" rx="28" ry="8" fill="rgba(242,196,90,.35)" />
                  <path
                    d="M16 70c0 10 10 16 24 16s24-6 24-16c0-8-6-14-12-18 8-6 14-14 14-24C66 12 54 2 40 2S14 12 14 28c0 10 6 18 14 24-6 4-12 10-12 18z"
                    fill="#F2C45A"
                    stroke="#B8801A"
                    strokeWidth="1.5"
                  />
                  <path d="M40 8c6 6 8 12 0 22C32 20 34 14 40 8z" fill="#E8731C" opacity="0.95" />
                </svg>
              </div>
              <div
                className="mt-3 h-[2px] w-[140px] overflow-hidden rounded-full"
                style={{ background: "rgba(255,242,214,.25)" }}
                role="progressbar"
                aria-labelledby={labelId}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-[#F2C45A] transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p
                className="mt-2 text-[12px] tracking-[0.2em] text-[rgba(242,196,90,.85)]"
                style={{ fontFamily: "var(--font-cinzel-label), serif" }}
              >
                {t("rt.loader.progress", { pct })}
              </p>
            </div>

            {(mode === "ready" || reduce) && (
              <button
                ref={ctaRef}
                type="button"
                onClick={onTap}
                className="absolute bottom-[76px] left-10 right-10 flex h-[52px] items-center justify-center rounded-full border-[1.5px] border-[#F2C45A] text-[13px] font-semibold uppercase tracking-[0.2em] text-[#FFF2D6]"
                style={{
                  background: "linear-gradient(180deg,#7A1F2B,#4A0E1E)",
                  fontFamily: "var(--font-cinzel-label), serif",
                }}
              >
                {t("rt.loader.cta")}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Always render children for SSR HTML & immediate image decode under the loader overlay. */}
      <div
        style={{
          pointerEvents: mode === "done" ? "auto" : "none",
        }}
      >
        {children}
      </div>
    </div>
  );
}

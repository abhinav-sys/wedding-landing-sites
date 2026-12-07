"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

const RT = "/templates/royal-temple";
const SESSION_KEY = "kalash-royal-temple-darshan-end";

function sanitizeGuestName(raw: string | null | undefined) {
  const s = (raw ?? "").trim().slice(0, 40);
  if (!s) return "";
  // Only letters and spaces (supports devanagari via \p{L}).
  const ok = /^[\p{L}\s]+$/u.test(s);
  return ok ? s : "";
}

function DarshanDiya({ size = 64 }: { size?: number }) {
  // 3-frame flicker using step timing (CSS keyframes are easier than per-frame JS).
  return (
    <div
      style={{
        width: size,
        height: size * 1.15,
        position: "relative",
        display: "block",
      }}
      aria-hidden
    >
      <style jsx>{`
        @keyframes diyaFlicker {
          0% {
            opacity: 0.92;
            transform: scaleY(1);
          }
          33% {
            opacity: 0.98;
            transform: scaleY(1.08) translateY(-1px);
          }
          66% {
            opacity: 0.86;
            transform: scaleY(0.96) translateY(1px);
          }
          100% {
            opacity: 0.92;
            transform: scaleY(1);
          }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 999,
          background:
            "radial-gradient(circle at 50% 68%, rgba(193,136,58,.45) 0%, rgba(205,119,85,0.0) 65%)",
          mixBlendMode: "screen",
          opacity: 0.8,
          pointerEvents: "none",
        }}
      />

      <svg viewBox="0 0 64 72" width={size} height={size * 1.12} style={{ display: "block" }}>
        <ellipse cx="32" cy="58" rx="18" ry="6" fill="#C5A059" opacity="0.35" />
        <path
          d="M14 46c4 10 14 16 18 16s14-6 18-16c-6 4-12 5-18 5s-12-1-18-5z"
          fill="#CC7755"
        />
        <path
          d="M32 12c6 8 12 14 12 22 0 8-5 14-12 14s-12-6-12-14c0-8 6-14 12-22z"
          fill="#CC7755"
          style={{
            transformOrigin: "32px 40px",
            animation: "diyaFlicker 1.2s steps(3) infinite",
          }}
        />
        <path
          d="M32 22c3 4 6 8 6 12 0 4-2.5 7-6 7s-6-3-6-7c0-4 3-8 6-12z"
          fill="#FDFBF7"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}

function AnimatedLetters({
  text,
  startDelay,
}: {
  text: string;
  startDelay: number;
}) {
  // Animate each character individually with a small stagger.
  const letters = Array.from(text);
  return (
    <span style={{ display: "inline-block" }} aria-hidden>
      {letters.map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          style={{ display: "inline-block" }}
          initial={{ opacity: 0, y: 24, rotate: -8, filter: "none" }}
          animate={{ opacity: 1, y: 0, rotate: 0, filter: "none" }}
          transition={{
            duration: 0.9,
            delay: startDelay + i * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

export function DarshanIntro({
  theme,
  groom,
  bride,
  preview,
  weddingDate,
  venueName,
  children,
}: {
  theme: ThemeTokens;
  groom: string;
  bride: string;
  preview?: boolean;
  weddingDate: string;
  venueName?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [guestName, setGuestName] = useState<string>("");

  const [vw, setVw] = useState<number>(1200);
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      setGuestName(sanitizeGuestName(params.get("to")));
    } catch {
      setGuestName("");
    }
  }, []);

  const useMobileVariant = vw <= 1200;

  const [mode, setMode] = useState<"idle" | "playing" | "end">(() => {
    if (preview) return "end";
    return "idle";
  });
  const [skipVisible, setSkipVisible] = useState(false);

  const hasEndedRef = useRef(false);
  const tapTimeoutRef = useRef<number | null>(null);

  const bellAudioRef = useRef<HTMLAudioElement | null>(null);
  const shehnaiAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (preview) {
      setMode("end");
      return;
    }

    try {
      const seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
      if (seen) setMode("end");
    } catch {
      /* private mode */
    }

    const t = window.setTimeout(() => setSkipVisible(true), 800);
    return () => window.clearTimeout(t);
  }, [preview]);

  useEffect(() => {
    if (mode !== "idle") return;
    if (!reduceMotion) return;

    const t = window.setTimeout(() => setMode("end"), 400);
    return () => window.clearTimeout(t);
  }, [mode, reduceMotion]);

  useEffect(() => {
    return () => {
      if (tapTimeoutRef.current) window.clearTimeout(tapTimeoutRef.current);
    };
  }, []);

  const onTap = () => {
    if (mode !== "idle") return;
    if (hasEndedRef.current) return;
    setMode("playing");

    try {
      window.navigator.vibrate?.(18);
    } catch {
      /* noop */
    }

    // Audio gating: play only after user interaction.
    const bell = bellAudioRef.current;
    const shehnai = shehnaiAudioRef.current;

    if (bell) {
      bell.currentTime = 0;
      bell.play().catch(() => {});
    }
    if (shehnai) {
      shehnai.loop = true;
      shehnai.volume = 0;
      shehnai.play().catch(() => {});

      const start = performance.now();
      const target = 0.55;
      const duration = 2500;

      const tick = () => {
        const now = performance.now();
        const t = Math.min(1, (now - start) / duration);
        // Simple ease-out ramp.
        const eased = 1 - Math.pow(1 - t, 3);
        shehnai.volume = eased * target;
        if (t < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }

    // End state after the full intro sequence.
    tapTimeoutRef.current = window.setTimeout(() => {
      hasEndedRef.current = true;
      setMode("end");
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* private mode */
      }
    }, 4600);
  };

  const onSkip = () => {
    if (mode === "end") return;
    hasEndedRef.current = true;
    setMode("end");
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode */
    }
  };

  const dateLine = `${formatWeddingDate(weddingDate)}${venueName ? ` · ${venueName}` : ""}`;

  const baseDelay = 0; // relative to tap
  const isEnd = mode === "end";

  const skySrc = useMobileVariant
    ? `${RT}/scenes/s1-sky-m-1080w.avif`
    : `${RT}/scenes/s1-sky-2560w.avif`;
  const mistBackSrc = useMobileVariant
    ? `${RT}/layers/s1-mist-back-1080w.avif`
    : `${RT}/layers/s1-mist-back-2560w.avif`;
  const mistFrontSrc = useMobileVariant
    ? `${RT}/layers/s1-mist-front-1080w.avif`
    : `${RT}/layers/s1-mist-front-2560w.avif`;
  const templeSrc = useMobileVariant
    ? `${RT}/layers/s1-temple-820w.avif`
    : `${RT}/layers/s1-temple-1100w.avif`;
  const flagSrc = useMobileVariant
    ? `${RT}/layers/s1-flag-160w.avif`
    : `${RT}/layers/s1-flag-200w.avif`;
  const toranLeftSrc = useMobileVariant
    ? `${RT}/layers/s1-toran-left-240w.avif`
    : `${RT}/layers/s1-toran-left-380w.avif`;
  const toranRightSrc = useMobileVariant
    ? `${RT}/layers/s1-toran-right-240w.avif`
    : `${RT}/layers/s1-toran-right-380w.avif`;
  const bellSrc = useMobileVariant
    ? `${RT}/layers/s1-bell-100w.avif`
    : `${RT}/layers/s1-bell-150w.avif`;

  return (
    <div className="relative">
      <audio ref={bellAudioRef} src={`${RT}/audio/temple-bell.mp3`} preload="auto" />
      <audio
        ref={shehnaiAudioRef}
        src={`${RT}/audio/shehnai-loop.mp3`}
        preload="auto"
      />

      <AnimatePresence>
        {mode !== "end" && (
          <motion.div
            key="overlay"
            className="fixed inset-0 z-50"
            style={{ background: "#1a0f0a" }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0.1 : 0.35 } }}
          >
            <div className="absolute inset-0" style={{ pointerEvents: "none" }}>
              {/* Deep night base */}
              <div style={{ position: "absolute", inset: 0 }} />
            </div>

            {/* Skip */}
            <div className="absolute right-4 top-4 z-10">
              {skipVisible && (
                <button
                  type="button"
                  onClick={onSkip}
                  className="rounded-full border border-white/25 bg-black/25 px-4 py-2 text-sm text-white backdrop-blur"
                >
                  Skip
                </button>
              )}
            </div>

            {/* Tap prompt or playing artwork */}
            {mode === "idle" ? (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "18%",
                    transform: "translateX(-50%)",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-tiro), serif",
                      color: theme.highlightGold ?? "#F1D27A",
                      fontSize: "clamp(18px, 5vw, 26px)",
                      lineHeight: 1.2,
                      marginBottom: 10,
                      textShadow: "0 2px 10px rgba(0,0,0,.35)",
                    }}
                  >
                    {guestName ? `${guestName} ji,` : "Aap"}{" "}
                    <span style={{ color: "#EEDCC0" }}>aapko saadar aamantran</span>
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontStyle: "italic",
                      color: theme.parchment ?? "#F3E7D3",
                      fontSize: 16,
                      opacity: 0.95,
                      marginBottom: 18,
                    }}
                  >
                    You are warmly invited
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <DarshanDiya size={84} />
                  </div>
                </div>

                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "7%",
                    transform: "translateX(-50%)",
                  }}
                >
                  <button
                    type="button"
                    onClick={onTap}
                    className="rounded-full border border-white/35 bg-black/20 px-6 py-3 text-sm font-medium text-[#FFF1C1] backdrop-blur"
                  >
                    Tap to receive the blessing
                  </button>
                </div>
              </>
            ) : (
              <div className="absolute inset-0">
                {/* Bloom + diya glow */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "18%",
                    transform: "translateX(-50%)",
                    width: 200,
                    height: 200,
                    borderRadius: 9999,
                    background:
                      "radial-gradient(circle, rgba(255,214,140,.55) 0%, rgba(255,170,80,.22) 35%, rgba(255,140,60,0) 70%)",
                    mixBlendMode: "screen",
                    opacity: 0,
                    pointerEvents: "none",
                  }}
                  initial={{ opacity: 0, scale: 0.2 }}
                  animate={{ opacity: 0, scale: [0.2, 3] }}
                  transition={{ duration: 0.9, delay: baseDelay + 0, ease: "easeOut" }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "18%",
                    transform: "translateX(-50%)",
                  }}
                >
                  <DarshanDiya size={84} />
                </div>

                {/* Sky fade-in */}
                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                >
                  {/* Use pre-composed background layers */}
                  <Image
                    src={skySrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "cover" }}
                  />
                </motion.div>

                {/* Mist */}
                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0.75 }}
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.75 }}
                  transition={{ duration: 1.8, delay: 0.3, ease: "easeOut" }}
                >
                  <Image
                    src={mistBackSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "cover" }}
                  />
                </motion.div>
                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0.85 }}
                  initial={{ x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.85 }}
                  transition={{ duration: 1.8, delay: 0.3, ease: "easeOut" }}
                >
                  <Image
                    src={mistFrontSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "cover" }}
                  />
                </motion.div>

                {/* Temple rise */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: 0,
                    transform: "translateX(-50%)",
                    width: "min(85vw, 520px)",
                    aspectRatio: "1100 / 829",
                    overflow: "visible",
                  }}
                  initial={{ y: "18%", scale: 0.94 }}
                  animate={{ y: "0%", scale: 1 }}
                  transition={{ duration: 1.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Image
                    src={templeSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "contain" }}
                  />
                </motion.div>

                {/* Flag unfurl */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 0,
                    width: useMobileVariant ? 90 : 110,
                    aspectRatio: useMobileVariant ? "160 / 186" : "200 / 232",
                    transform: "translateX(-50%)",
                    overflow: "visible",
                  }}
                  initial={{ scaleX: 0, transformOrigin: "50% 0%" }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.0, delay: 1.4, ease: "easeOut" }}
                >
                  <Image
                    src={flagSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "contain" }}
                  />
                </motion.div>

                {/* Toran drop */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: useMobileVariant ? "56vw" : "44vw",
                    aspectRatio: useMobileVariant ? "240 / 582" : "380 / 922",
                    overflow: "visible",
                  }}
                  initial={{ y: "-110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 90, damping: 14, delay: 1.6 }}
                >
                  <Image
                    src={toranLeftSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "contain" }}
                  />
                </motion.div>
                <motion.div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    width: useMobileVariant ? "56vw" : "44vw",
                    aspectRatio: useMobileVariant ? "240 / 582" : "380 / 922",
                    overflow: "visible",
                  }}
                  initial={{ y: "-110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 90, damping: 14, delay: 1.6 }}
                >
                  <Image
                    src={toranRightSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "contain" }}
                  />
                </motion.div>

                {/* Bells */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: "20%",
                    top: "6%",
                    width: useMobileVariant ? 96 : 120,
                    aspectRatio: useMobileVariant ? "100 / 321" : "150 / 482",
                    overflow: "visible",
                  }}
                  initial={{ rotate: 6, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 3.0, delay: 1.6, ease: "easeOut" }}
                >
                  <Image
                    src={bellSrc}
                    alt=""
                    fill
                    unoptimized
                    style={{ objectFit: "contain" }}
                  />
                </motion.div>

                {/* Names */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "44%",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontWeight: 600,
                      color: theme.brown,
                      fontSize: "clamp(3.2rem, 9vw, 7.5rem)",
                      lineHeight: 0.95,
                    }}
                  >
                    <AnimatedLetters text={groom} startDelay={2.2} />
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-pinyon), cursive",
                      color: theme.highlightGold ?? "#F1D27A",
                      fontSize: "clamp(2rem, 7vw, 3.5rem)",
                      marginTop: -8,
                      lineHeight: 1.0,
                    }}
                  >
                    <AnimatedLetters text={"weds"} startDelay={2.2 + groom.length * 0.045} />
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontWeight: 600,
                      color: theme.brown,
                      fontSize: "clamp(3.2rem, 9vw, 7.5rem)",
                      lineHeight: 0.95,
                    }}
                  >
                    <AnimatedLetters
                      text={bride}
                      startDelay={2.2 + groom.length * 0.045 + "weds".length * 0.045}
                    />
                  </div>
                </div>

                {/* Foil sweep */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: "8%",
                    right: "8%",
                    top: "42%",
                    height: "32%",
                    pointerEvents: "none",
                    backgroundImage:
                      "linear-gradient(105deg, rgba(255,241,193,.0) 0%, rgba(255,241,193,.55) 30%, rgba(197,160,89,.55) 52%, rgba(255,241,193,.0) 100%)",
                    backgroundSize: "200% 100%",
                    backgroundPosition: "-100% 50%",
                    mixBlendMode: "screen",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, backgroundPosition: ["-100% 50%", "200% 50%"] }}
                  transition={{ duration: 1.4, delay: 3.3, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Shloka + date */}
                <motion.div
                  style={{ position: "absolute", left: 0, right: 0, bottom: "16%", textAlign: "center" }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 3.4, ease: "easeOut" }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-tiro), serif",
                      color: theme.highlightGold ?? "#F1D27A",
                      fontSize: 18,
                      marginBottom: 10,
                    }}
                  >
                    ॥ श्री गणेशाय नमः ॥
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      color: theme.parchment ?? "#F3E7D3",
                      fontSize: 16,
                      opacity: 0.9,
                    }}
                  >
                    {dateLine}
                  </div>
                </motion.div>

                {/* Scroll cue */}
                <motion.div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: "6%",
                    textAlign: "center",
                    color: "#FFF1C1",
                    fontFamily: "var(--font-marcellus-sc), serif",
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 4.2 }}
                >
                  <div style={{ fontSize: "0.72rem", opacity: 0.95 }}>
                    Scroll to begin the journey
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      display: "inline-block",
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      border: "1px solid rgba(241,210,122,.7)",
                      position: "relative",
                    }}
                  >
                    <motion.div
                      animate={{ y: [0, 6, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%,-55%)",
                        width: 0,
                        height: 0,
                        borderLeft: "6px solid transparent",
                        borderRight: "6px solid transparent",
                        borderTop: "8px solid rgba(241,210,122,.95)",
                      }}
                    />
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content is visible only after the intro finishes */}
      <div style={{ opacity: isEnd ? 1 : 0, pointerEvents: isEnd ? "auto" : "none" }}>
        {children}
      </div>
    </div>
  );
}


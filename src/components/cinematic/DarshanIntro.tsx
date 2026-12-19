"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  resetScrollToTop,
  shouldHonorAutomatedGateSkip,
  subscribeFreshPageRestore,
} from "@/lib/invite/fresh-start";
import type { ThemeTokens } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

const RT = "/templates/royal-temple";
const SESSION_KEY = "kalash-royal-temple-darshan-end";

function sanitizeGuestName(raw: string | null | undefined) {
  const s = (raw ?? "").trim().slice(0, 40);
  if (!s) return "";
  const ok = /^[\p{L}\s]+$/u.test(s);
  return ok ? s : "";
}

function PaintedDiya({ size = 84 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size * 1.28,
        position: "relative",
        display: "block",
      }}
      aria-hidden
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "8%",
          transform: "translateX(-50%)",
          width: size * 2.4,
          height: size * 2.4,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(255,214,140,.55) 0%, rgba(255,170,80,.22) 35%, rgba(255,140,60,0) 70%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <Image
        src={`${RT}/layers/s0-diya-260w.avif`}
        alt=""
        width={260}
        height={332}
        unoptimized
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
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
  preview: _preview,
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
  // preview is intentionally unused for skip — demo / visual tests must show Darshan.
  void _preview;

  const reduceMotion = useReducedMotion();
  const [guestName, setGuestName] = useState<string>("");

  // Always start idle so SSR and first client paint match (no sessionStorage in initializer).
  const [mode, setMode] = useState<"idle" | "playing" | "end">("idle");
  const [skipVisible, setSkipVisible] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const hasEndedRef = useRef(false);
  const tapTimeoutRef = useRef<number | null>(null);

  const bellAudioRef = useRef<HTMLAudioElement | null>(null);
  const shehnaiAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      setGuestName(sanitizeGuestName(params.get("to")));
    } catch {
      setGuestName("");
    }
  }, []);

  useEffect(() => {
    resetScrollToTop();
    if (shouldHonorAutomatedGateSkip(SESSION_KEY)) setMode("end");
    setHydrated(true);

    const t = window.setTimeout(() => setSkipVisible(true), 800);
    const unsubscribeRestore = subscribeFreshPageRestore(() => {
      hasEndedRef.current = false;
      setMode("idle");
    });
    return () => {
      window.clearTimeout(t);
      unsubscribeRestore();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (mode !== "idle") return;
    if (!reduceMotion) return;

    const t = window.setTimeout(() => setMode("end"), 400);
    return () => window.clearTimeout(t);
  }, [mode, reduceMotion, hydrated]);

  useEffect(() => {
    if (mode === "end") {
      window.dispatchEvent(new Event("kalash:envelope-done"));
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      if (tapTimeoutRef.current) window.clearTimeout(tapTimeoutRef.current);
    };
  }, []);

  const onTap = () => {
    if (mode !== "idle") return;
    if (hasEndedRef.current) return;
    setMode("playing");
    window.dispatchEvent(new Event("kalash:envelope-opening"));

    try {
      window.navigator.vibrate?.(18);
    } catch {
      /* noop */
    }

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
        const eased = 1 - Math.pow(1 - t, 3);
        shehnai.volume = eased * target;
        if (t < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }

    tapTimeoutRef.current = window.setTimeout(() => {
      hasEndedRef.current = true;
      resetScrollToTop();
      setMode("end");
    }, 4600);
  };

  const onSkip = () => {
    if (mode === "end") return;
    hasEndedRef.current = true;
    resetScrollToTop();
    setMode("end");
  };

  const dateLine = `${formatWeddingDate(weddingDate)}${venueName ? ` · ${venueName}` : ""}`;

  const baseDelay = 0;
  const isEnd = mode === "end";

  const greetingHindi = guestName
    ? `${guestName} जी, आप को सादर आमंत्रण`
    : "आप को सादर आमंत्रण";

  return (
    <div className="relative">
      <audio ref={bellAudioRef} src={`${RT}/audio/temple-bell.mp3`} preload="none" />
      <audio
        ref={shehnaiAudioRef}
        src={`${RT}/audio/shehnai-loop.mp3`}
        preload="none"
      />

      <AnimatePresence>
        {mode !== "end" && (
          <motion.div
            key="overlay"
            data-envelope-overlay="1"
            className="fixed inset-0 z-50"
            style={{ background: "#1a0f0a" }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0.1 : 0.35 } }}
          >
            {/* Idle / playing share the night composition; playing crossfades to dawn layers */}
            {mode === "idle" && (
              <>
                <div className="absolute inset-0" aria-hidden>
                  <Image
                    src={`${RT}/scenes/s0-night-m-1080w.avif`}
                    alt=""
                    fill
                    unoptimized
                    priority
                    className="object-cover max-[1200px]:block hidden"
                    sizes="100vw"
                  />
                  <Image
                    src={`${RT}/scenes/s0-night-2560w.avif`}
                    alt=""
                    fill
                    unoptimized
                    priority
                    className="object-cover max-[1200px]:hidden block"
                    sizes="100vw"
                  />
                </div>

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

                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "12%",
                    transform: "translateX(-50%)",
                    textAlign: "center",
                    width: "90%",
                    maxWidth: 520,
                  }}
                >
                  <div
                    className="rt-hindi"
                    style={{
                      color: theme.highlightGold ?? "#F1D27A",
                      fontSize: "clamp(18px, 5vw, 26px)",
                      lineHeight: 1.35,
                      marginBottom: 10,
                      textShadow: "0 2px 10px rgba(0,0,0,.35)",
                    }}
                  >
                    {greetingHindi}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontStyle: "italic",
                      color: theme.parchment ?? "#F3E7D3",
                      fontSize: 16,
                      opacity: 0.95,
                    }}
                  >
                    You are warmly invited
                  </div>
                </div>

                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "18%",
                    transform: "translateX(-50%)",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <PaintedDiya size={84} />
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
            )}

            {mode === "playing" && (
              <div className="absolute inset-0">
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
                  animate={{ opacity: [0.8, 0], scale: [0.2, 3] }}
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
                  <PaintedDiya size={84} />
                </div>

                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                >
                  <Image
                    src={`${RT}/scenes/s1-sky-m-1080w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:block hidden"
                    sizes="100vw"
                  />
                  <Image
                    src={`${RT}/scenes/s1-sky-2560w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:hidden block"
                    sizes="100vw"
                  />
                </motion.div>

                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0.75 }}
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.75 }}
                  transition={{ duration: 1.8, delay: 0.3, ease: "easeOut" }}
                >
                  <Image
                    src={`${RT}/layers/s1-mist-back-1080w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:block hidden"
                    sizes="100vw"
                  />
                  <Image
                    src={`${RT}/layers/s1-mist-back-2560w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:hidden block"
                    sizes="100vw"
                  />
                </motion.div>
                <motion.div
                  style={{ position: "absolute", inset: 0, opacity: 0.85 }}
                  initial={{ x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.85 }}
                  transition={{ duration: 1.8, delay: 0.3, ease: "easeOut" }}
                >
                  <Image
                    src={`${RT}/layers/s1-mist-front-1080w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:block hidden"
                    sizes="100vw"
                  />
                  <Image
                    src={`${RT}/layers/s1-mist-front-2560w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover max-[1200px]:hidden block"
                    sizes="100vw"
                  />
                </motion.div>

                <motion.div
                  className="absolute bottom-0 left-1/2 overflow-visible"
                  style={{
                    width: "min(102vw, 520px)",
                    aspectRatio: "1100 / 829",
                  }}
                  initial={{ y: "18%", scale: 0.94, x: "-50%" }}
                  animate={{ y: "0%", scale: 1, x: "-50%" }}
                  transition={{ duration: 1.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Image
                    src={`${RT}/layers/s1-temple-820w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain max-[1200px]:block hidden"
                    sizes="(max-width: 1200px) 102vw, 520px"
                  />
                  <Image
                    src={`${RT}/layers/s1-temple-1100w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain max-[1200px]:hidden block"
                    sizes="520px"
                  />
                </motion.div>

                <motion.div
                  className="absolute left-1/2 top-0 overflow-visible"
                  style={{
                    width: 110,
                    aspectRatio: "200 / 232",
                    transform: "translateX(-50%)",
                  }}
                  initial={{ scaleX: 0, transformOrigin: "50% 0%" }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.0, delay: 1.4, ease: "easeOut" }}
                >
                  <Image
                    src={`${RT}/layers/s1-flag-200w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="110px"
                  />
                </motion.div>

                <motion.div
                  className="absolute left-0 top-0 overflow-visible"
                  style={{
                    width: "44vw",
                    aspectRatio: "380 / 922",
                  }}
                  initial={{ y: "-110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 90, damping: 14, delay: 1.6 }}
                >
                  <Image
                    src={`${RT}/layers/s1-toran-left-380w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="44vw"
                  />
                </motion.div>
                <motion.div
                  className="absolute right-0 top-0 overflow-visible"
                  style={{
                    width: "44vw",
                    aspectRatio: "380 / 922",
                  }}
                  initial={{ y: "-110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 90, damping: 14, delay: 1.6 }}
                >
                  <Image
                    src={`${RT}/layers/s1-toran-right-380w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="44vw"
                  />
                </motion.div>

                <motion.div
                  className="absolute overflow-visible"
                  style={{
                    left: "20%",
                    top: "6%",
                    width: 120,
                    aspectRatio: "150 / 482",
                  }}
                  initial={{ rotate: 6, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 3.0, delay: 1.6, ease: "easeOut" }}
                >
                  <Image
                    src={`${RT}/layers/s1-bell-150w.avif`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="120px"
                  />
                </motion.div>

                {/* Names stay in the top sky band during the playing sequence */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "8%",
                    textAlign: "center",
                    maxHeight: "25%",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-cormorant), serif",
                      fontWeight: 600,
                      color: theme.brown,
                      fontSize: "clamp(2.4rem, 7vw, 5.5rem)",
                      lineHeight: 0.95,
                    }}
                  >
                    <AnimatedLetters text={groom} startDelay={2.2} />
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-pinyon), cursive",
                      color: theme.highlightGold ?? "#F1D27A",
                      fontSize: "clamp(1.5rem, 5vw, 2.75rem)",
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
                      fontSize: "clamp(2.4rem, 7vw, 5.5rem)",
                      lineHeight: 0.95,
                    }}
                  >
                    <AnimatedLetters
                      text={bride}
                      startDelay={2.2 + groom.length * 0.045 + "weds".length * 0.045}
                    />
                  </div>
                </div>

                <motion.div
                  style={{
                    position: "absolute",
                    left: "8%",
                    right: "8%",
                    top: "6%",
                    height: "28%",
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

                <motion.div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "min(32%, 28vh)",
                    textAlign: "center",
                  }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 3.4, ease: "easeOut" }}
                >
                  <div
                    className="rt-hindi"
                    style={{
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

      <div style={{ opacity: isEnd ? 1 : 0, pointerEvents: isEnd ? "auto" : "none" }}>
        {children}
      </div>
    </div>
  );
}

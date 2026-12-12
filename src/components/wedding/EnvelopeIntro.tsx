"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  resetScrollToTop,
  shouldHonorAutomatedGateSkip,
  subscribeFreshPageRestore,
} from "@/lib/invite/fresh-start";
import type { ThemeTokens } from "@/lib/themes";

function WaxSeal({ color, accent }: { color: string; accent: string }) {
  return (
    <svg viewBox="0 0 96 96" className="h-20 w-20 kalash-foil" aria-hidden>
      <circle cx="48" cy="48" r="40" fill={color} />
      <circle cx="48" cy="48" r="32" fill={accent} opacity="0.92" />
      <circle cx="48" cy="48" r="24" fill={color} opacity="0.55" />
      <path
        d="M48 28c6 8 14 12 14 22 0 8-6 14-14 14s-14-6-14-14c0-10 8-14 14-22z"
        fill="#FDFBF7"
        opacity="0.85"
      />
      <circle cx="48" cy="50" r="5" fill="#FDFBF7" opacity="0.9" />
    </svg>
  );
}

export function EnvelopeIntro({
  theme,
  groom,
  bride,
  preview,
  children,
}: {
  theme: ThemeTokens;
  groom: string;
  bride: string;
  preview?: boolean;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(Boolean(preview));
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (preview) return;
    resetScrollToTop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || shouldHonorAutomatedGateSkip("kalash-invite-open")) setOpen(true);
    return subscribeFreshPageRestore(() => {
      setOpening(false);
      setOpen(false);
    });
  }, [preview]);

  function openInvite() {
    if (opening || open) return;
    resetScrollToTop();
    if (reduceMotion) {
      setOpen(true);
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      resetScrollToTop();
      setOpen(true);
      setOpening(false);
    }, 900);
  }

  return (
    <div className="relative">
      <div
        className={open ? "opacity-100" : "pointer-events-none opacity-0"}
        style={{ transition: reduceMotion ? undefined : "opacity 0.45s ease 0.15s" }}
        aria-hidden={!open}
      >
        {children}
      </div>

      <AnimatePresence>
        {!open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-5"
            style={{ background: theme.ivory }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(ellipse at center, ${theme.gold}33 0%, transparent 65%)`,
              }}
            />

            <button
              type="button"
              onClick={openInvite}
              className="relative z-10 w-full max-w-md origin-bottom perspective-[1200px]"
              aria-label="Open invitation"
            >
              <div className="relative mx-auto aspect-[5/3.4] w-full max-w-sm">
                {/* envelope body */}
                <div
                  className="absolute inset-0 border shadow-2xl"
                  style={{
                    background: `linear-gradient(160deg, ${theme.ivory}, ${theme.accentSoft})`,
                    borderColor: theme.gold,
                  }}
                />
                {/* flap */}
                <motion.div
                  className="absolute inset-x-0 top-0 origin-top"
                  style={{
                    height: "48%",
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    background: `linear-gradient(180deg, ${theme.brown}, ${theme.green})`,
                    borderBottom: `1px solid ${theme.gold}`,
                  }}
                  animate={
                    opening
                      ? { rotateX: -158, opacity: 0.85 }
                      : { rotateX: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                />
                {/* inner card peek */}
                <div
                  className="absolute inset-x-6 bottom-6 top-[28%] border px-4 py-5 text-center"
                  style={{
                    background: theme.ivory,
                    borderColor: `${theme.gold}88`,
                    color: theme.brown,
                  }}
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.35em]"
                    style={{ color: theme.gold }}
                  >
                    You are invited
                  </p>
                  <p className="mt-3 text-3xl kalash-foil" style={{ fontFamily: theme.fontDisplay }}>
                    {groom}
                  </p>
                  <p
                    className="text-2xl"
                    style={{ fontFamily: theme.fontScript, color: theme.terracotta }}
                  >
                    & {bride}
                  </p>
                  <span
                    className="mt-5 inline-block border px-4 py-1.5 text-[10px] uppercase tracking-[0.22em]"
                    style={{ borderColor: theme.gold }}
                  >
                    {opening ? "Opening…" : "Open invitation"}
                  </span>
                </div>
                {/* wax seal */}
                <motion.div
                  className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2"
                  animate={
                    opening
                      ? { scale: 0.7, opacity: 0, y: 24 }
                      : { scale: [1, 1.04, 1], opacity: 1, y: 0 }
                  }
                  transition={
                    opening
                      ? { duration: 0.45 }
                      : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <WaxSeal color={theme.gold} accent={theme.terracotta} />
                </motion.div>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

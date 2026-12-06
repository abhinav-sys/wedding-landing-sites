"use client";

import { useEffect, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";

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
  const [open, setOpen] = useState(Boolean(preview));

  useEffect(() => {
    if (preview) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem("kalash-invite-open") === "1";
    if (reduce || seen) setOpen(true);
  }, [preview]);

  function openInvite() {
    setOpen(true);
    try {
      window.sessionStorage.setItem("kalash-invite-open", "1");
    } catch {
      /* private mode */
    }
  }

  return (
    <div className="relative">
      {children}
      {!open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-5"
          style={{ background: theme.ivory }}
        >
          <div className="absolute inset-y-0 left-0 w-1/2" style={{ background: theme.brown }} />
          <div className="absolute inset-y-0 right-0 w-1/2" style={{ background: theme.green }} />
          <button
            type="button"
            onClick={openInvite}
            className="relative z-10 w-full max-w-md border px-8 py-10 text-center shadow-2xl"
            style={{
              background: theme.ivory,
              borderColor: theme.gold,
              color: theme.brown,
            }}
          >
            <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: theme.gold }}>
              You are invited
            </p>
            <p className="mt-4 text-4xl" style={{ fontFamily: theme.fontDisplay }}>
              {groom}
            </p>
            <p className="text-3xl" style={{ fontFamily: theme.fontScript, color: theme.terracotta }}>
              & {bride}
            </p>
            <span
              className="mt-8 inline-block border px-5 py-2 text-xs uppercase tracking-[0.22em]"
              style={{ borderColor: theme.gold }}
            >
              Open invitation
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

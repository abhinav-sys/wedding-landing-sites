"use client";

import { useEffect, useState } from "react";
import { useInvite, useMusic } from "@/lib/invite";

/** First-visit sound consent; loader taps should call `music.enable()` directly. */
export function MusicConsent() {
  const { t, wedding, preview } = useInvite();
  const music = useMusic();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (preview || !music.src) {
      setVisible(false);
      return;
    }
    try {
      const stored = window.localStorage.getItem(`kalash-music-consent-${wedding.id}`);
      setVisible(stored !== "0" && stored !== "1");
    } catch {
      setVisible(true);
    }
  }, [music.src, preview, wedding.id]);

  if (preview || !music.src || !visible || music.hasConsent) return null;

  return (
    <div
      className="fixed inset-x-3 z-[70] max-w-md"
      style={{ bottom: "calc(88px + env(safe-area-inset-bottom))" }}
    >
      <div
        role="dialog"
        aria-modal="false"
        aria-label={t("invite.music.consentTitle")}
        className="rounded-[20px] border border-[rgba(184,128,26,.35)] bg-[rgba(255,246,229,.96)] p-4 shadow-lg backdrop-blur"
      >
        <p className="text-sm text-[var(--kt-ink,#2B1418)]">{t("invite.music.consentTitle")}</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full bg-[var(--kt-maroon-deep,#4A0E1E)] px-4 text-sm font-semibold text-[#FFF2D6]"
            onClick={() => {
              void music.enable();
              setVisible(false);
            }}
          >
            {t("invite.music.yes")}
          </button>
          <button
            type="button"
            className="min-h-11 flex-1 rounded-full border border-[var(--kt-maroon,#7A1F2B)] px-4 text-sm font-semibold text-[var(--kt-maroon-deep,#4A0E1E)]"
            onClick={() => {
              music.decline();
              setVisible(false);
            }}
          >
            {t("invite.music.no")}
          </button>
        </div>
      </div>
    </div>
  );
}
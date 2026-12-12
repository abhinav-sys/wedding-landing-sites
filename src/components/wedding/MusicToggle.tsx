"use client";

import { useInvite, useMusic } from "@/lib/invite";
import type { ThemeTokens } from "@/lib/themes";

/**
 * Generic-template music control (bottom-right). Uses invite consent + audio engine.
 */
export function MusicToggle({
  src: srcProp,
  title,
  theme,
}: {
  src?: string;
  title?: string;
  theme: ThemeTokens;
}) {
  const { t } = useInvite();
  const music = useMusic();
  const src = srcProp || music.src;
  const on = music.state === "on";

  if (!src && !music.src) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label={on ? t("invite.music.pause") : t("invite.music.play")}
      aria-pressed={on}
      title={title || music.src ? "Music" : "Original Kalash drone"}
      onClick={() => void music.toggle()}
      className="fixed z-40 flex h-11 min-w-11 items-center justify-center rounded-full border px-3 text-xs tracking-wide shadow-sm backdrop-blur"
      style={{
        borderColor: `${theme.gold}99`,
        background: `${theme.ivory}ee`,
        color: theme.brown,
        right: 14,
        bottom: "var(--kt-chrome-bottom, calc(16px + env(safe-area-inset-bottom)))",
      }}
    >
      {on ? t("invite.music.on") : "♪"}
    </button>
  );
}
"use client";

import { useEffect, useRef, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";

export function MusicToggle({
  src,
  title,
  theme,
}: {
  src?: string;
  title?: string;
  theme: ThemeTokens;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.35;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  if (!src) return null;

  return (
    <button
      type="button"
      aria-label={on ? "Mute music" : "Play music"}
      title={title || "Music"}
      onClick={async () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (on) {
          audio.pause();
          setOn(false);
        } else {
          try {
            await audio.play();
            setOn(true);
          } catch {
            setOn(false);
          }
        }
      }}
      className="fixed right-4 top-4 z-40 rounded-full border px-3 py-2 text-xs tracking-wide shadow-sm backdrop-blur"
      style={{
        borderColor: `${theme.gold}99`,
        background: `${theme.ivory}ee`,
        color: theme.brown,
      }}
    >
      {on ? "♪ Music on" : "♪ Music"}
    </button>
  );
}

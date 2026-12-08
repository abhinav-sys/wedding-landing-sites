"use client";

import { useEffect, useRef, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";

/**
 * Plays an uploaded track when one is set.
 * Otherwise plays a quiet original sine drone generated in the browser (not a recorded song).
 */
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
  const droneRef = useRef<{ stop: () => void } | null>(null);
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

  useEffect(() => {
    return () => droneRef.current?.stop();
  }, []);

  async function toggle() {
    if (src && audioRef.current) {
      if (on) {
        audioRef.current.pause();
        setOn(false);
      } else {
        try {
          await audioRef.current.play();
          setOn(true);
        } catch {
          setOn(false);
        }
      }
      return;
    }
    if (on) {
      droneRef.current?.stop();
      droneRef.current = null;
      setOn(false);
      return;
    }
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 196;
    gain.gain.value = 0.045;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    droneRef.current = {
      stop: () => {
        osc.stop();
        void ctx.close();
      },
    };
    setOn(true);
  }

  return (
    <button
      type="button"
      aria-label={on ? "Mute music" : "Play music"}
      title={title || (src ? "Music" : "Original Kalash drone")}
      onClick={() => void toggle()}
      className="fixed right-4 z-40 whitespace-nowrap rounded-full border px-3 py-2 text-xs tracking-wide shadow-sm backdrop-blur top-[4.25rem] sm:top-4"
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

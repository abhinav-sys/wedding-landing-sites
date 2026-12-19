"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The couple's music plus soft bells, both started by the guest's own tap. */
export function useInviteSound(musicUrl?: string) {
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const context = useRef<AudioContext | null>(null);
  const music = useRef<HTMLAudioElement | null>(null);

  const bell = useCallback((notes: number[]) => {
    const audio = context.current;
    if (!audio || mutedRef.current) return;
    notes.forEach((frequency, i) => {
      const start = audio.currentTime + i * 0.16;
      // A bell is a note with a quieter, faster-fading upper partial.
      [[frequency, 0.07, 1.8], [frequency * 2.76, 0.02, 0.6]].forEach(([pitch, volume, length]) => {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = pitch;
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(gain).connect(audio.destination);
        tone.start(start);
        tone.stop(start + length);
      });
    });
  }, []);

  const start = useCallback(() => {
    try {
      context.current ??= new AudioContext();
      bell([523.25, 659.25, 783.99, 1046.5]);
      if (musicUrl && !music.current) {
        music.current = new Audio(musicUrl);
        music.current.loop = true;
        music.current.volume = 0.45;
      }
      if (!mutedRef.current) void music.current?.play().catch(() => {});
    } catch {
      // No audio support: the invitation works silently.
    }
  }, [bell, musicUrl]);

  const toggle = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (mutedRef.current) music.current?.pause();
    else void music.current?.play().catch(() => {});
  }, []);

  useEffect(
    () => () => {
      music.current?.pause();
      void context.current?.close();
    },
    [],
  );

  return { muted, toggle, start, chime: () => bell([783.99]) };
}

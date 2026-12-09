"use client";

import { useEffect, useRef } from "react";
import { useInvite, useMusic } from "./index";

const VOLUME = 0.35;
const FADE_IN_MS = 1200;
const FADE_OUT_MS = 400;

/** Renders the invite audio element; mount once per invite page. */
export function MusicEngine() {
  const { wedding, preview } = useInvite();
  const music = useMusic();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);

  useEffect(() => {
    if (preview) return;
    const audio = audioRef.current;
    if (!audio || !music.src) return;

    const clearFade = () => {
      if (fadeRef.current) {
        window.clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    };

    const fadeTo = (target: number, duration: number, then?: () => void) => {
      clearFade();
      const start = audio.volume;
      const steps = Math.max(1, Math.floor(duration / 40));
      let i = 0;
      fadeRef.current = window.setInterval(() => {
        i += 1;
        audio.volume = start + ((target - start) * i) / steps;
        if (i >= steps) {
          clearFade();
          audio.volume = target;
          then?.();
        }
      }, 40);
    };

    if (music.state === "on" && music.hasConsent) {
      if (audio.paused) {
        audio.volume = 0;
        void audio.play().catch(() => {
          /* blocked — hook sets state */
        });
      }
      fadeTo(VOLUME, FADE_IN_MS);
    } else if (music.state === "off") {
      fadeTo(0, FADE_OUT_MS, () => audio.pause());
    }

    return clearFade;
  }, [music.hasConsent, music.src, music.state, preview]);

  useEffect(() => {
    if (preview) return;
    const onUnlock = () => {
      const audio = audioRef.current;
      if (!audio || !music.src) return;
      if (audio.paused) {
        audio.volume = 0.05;
        void audio.play().catch(() => {});
      }
    };
    window.addEventListener("kalash:music-unlock", onUnlock);
    return () => window.removeEventListener("kalash:music-unlock", onUnlock);
  }, [music.src, preview]);

  useEffect(() => {
    if (preview) return;
    const onVis = () => {
      const audio = audioRef.current;
      if (!audio || !music.src) return;
      if (document.visibilityState === "hidden") {
        audio.pause();
      } else if (music.state === "on" && music.hasConsent) {
        void audio.play().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [music.hasConsent, music.src, music.state, preview]);

  if (preview || !music.src) return null;

  return (
    <audio
      ref={audioRef}
      src={music.src}
      loop
      preload="metadata"
      aria-hidden
      playsInline
      title={wedding.data.musicTitle || "Wedding music"}
    />
  );
}
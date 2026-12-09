"use client";

import { useEffect, useRef, useState } from "react";
import { useInvite, useMusic } from "./index";
import { playBirdsAmbienceOnce, stopActiveCues } from "./sound";

const BASE_VOLUME = 0.35;
const DUCK_VOLUME = 0.15;
const FADE_IN_MS = 1200;
const FADE_OUT_MS = 350;

type UnlockDetail = {
  rampDelayMs?: number;
  rampDurationMs?: number;
};

type DuckDetail = {
  ducked?: boolean;
};

/** Renders the lazy invite audio element; fetches & plays only after user interaction. */
export function MusicEngine() {
  const { wedding, preview } = useInvite();
  const music = useMusic();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const rampTimerRef = useRef<number | null>(null);
  const duckedRef = useRef(false);
  const rampPendingRef = useRef(false);
  const [unlocked, setUnlocked] = useState(false);

  const clearTimers = () => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
    if (rampTimerRef.current !== null) {
      window.clearTimeout(rampTimerRef.current);
      rampTimerRef.current = null;
    }
  };

  const fadeTo = (audio: HTMLAudioElement, target: number, duration: number, then?: () => void) => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
    const start = audio.volume;
    const steps = Math.max(1, Math.floor(duration / 40));
    let i = 0;
    fadeRef.current = window.setInterval(() => {
      i += 1;
      audio.volume = Math.max(0, Math.min(1, start + ((target - start) * i) / steps));
      if (i >= steps) {
        if (fadeRef.current !== null) {
          window.clearInterval(fadeRef.current);
          fadeRef.current = null;
        }
        audio.volume = target;
        then?.();
      }
    }, 40);
  };

  useEffect(() => {
    if (preview) return;
    const audio = audioRef.current;
    if (!audio || !music.src || !unlocked) return;

    const target = duckedRef.current ? DUCK_VOLUME : BASE_VOLUME;
    if (music.state === "on" && music.hasConsent) {
      if (audio.paused) {
        audio.volume = 0;
        void audio.play().catch(() => {
          /* Safari/Chrome autoplay block handled by unlock listener */
        });
      }
      if (!rampPendingRef.current) {
        fadeTo(audio, target, FADE_IN_MS);
      }
    } else if (music.state === "off") {
      clearTimers();
      rampPendingRef.current = false;
      stopActiveCues();
      fadeTo(audio, 0, FADE_OUT_MS, () => {
        audio.pause();
      });
    }

    return () => {
      if (fadeRef.current !== null) {
        window.clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    };
  }, [music.hasConsent, music.src, music.state, preview, unlocked]);

  useEffect(() => {
    if (preview || !music.src) return;

    const onUnlock = (ev: Event) => {
      const detail = (ev as CustomEvent<UnlockDetail>).detail;
      const delayMs = detail?.rampDelayMs ?? 0;
      const durationMs = detail?.rampDurationMs ?? FADE_IN_MS;

      setUnlocked(true);
      const audio = audioRef.current;
      if (!audio) return;

      // Ensure src is assigned synchronously during pointerdown so Safari unlocks playback.
      if (!audio.getAttribute("src")) {
        audio.setAttribute("src", music.src!);
        audio.load();
      }
      clearTimers();

      const startRamp = () => {
        rampPendingRef.current = false;
        const target = duckedRef.current ? DUCK_VOLUME : BASE_VOLUME;
        fadeTo(audio, target, durationMs);
      };

      if (audio.paused) {
        audio.volume = 0;
        void audio.play().catch(() => {
          /* ignore */
        });
      }

      if (delayMs > 0) {
        rampPendingRef.current = true;
        audio.volume = 0;
        rampTimerRef.current = window.setTimeout(startRamp, delayMs);
      } else {
        startRamp();
      }
    };

    const onDuck = (ev: Event) => {
      const detail = (ev as CustomEvent<DuckDetail>).detail;
      duckedRef.current = Boolean(detail?.ducked);
      const audio = audioRef.current;
      if (!audio || audio.paused || rampPendingRef.current) return;
      fadeTo(audio, duckedRef.current ? DUCK_VOLUME : BASE_VOLUME, 240);
    };

    window.addEventListener("kalash:music-unlock", onUnlock);
    window.addEventListener("kalash:music-duck", onDuck);
    return () => {
      window.removeEventListener("kalash:music-unlock", onUnlock);
      window.removeEventListener("kalash:music-duck", onDuck);
    };
  }, [music.src, preview]);

  useEffect(() => {
    if (preview || !music.src) return;
    const onVis = () => {
      const audio = audioRef.current;
      if (document.visibilityState === "hidden") {
        stopActiveCues();
        if (audio) audio.pause();
      } else if (unlocked && music.state === "on" && music.hasConsent && audio) {
        void audio.play().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [music.hasConsent, music.src, music.state, preview, unlocked]);

  useEffect(() => {
    if (preview || !unlocked || music.state !== "on" || !music.hasConsent) return;
    if (typeof IntersectionObserver === "undefined") return;
    let obs: IntersectionObserver | null = null;
    const attach = () => {
      const lotus = document.querySelector('[data-scene="lotus-pond"]');
      if (!lotus) return false;
      obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            playBirdsAmbienceOnce("/templates/royal-temple/audio/ambience-birds.mp3", false);
            obs?.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      obs.observe(lotus);
      return true;
    };
    let timer: number | null = null;
    if (!attach()) {
      timer = window.setInterval(() => {
        if (attach() && timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      }, 600);
    }
    return () => {
      if (timer !== null) window.clearInterval(timer);
      obs?.disconnect();
    };
  }, [music.hasConsent, music.state, preview, unlocked]);

  useEffect(() => clearTimers, []);

  if (preview || !music.src) return null;

  return (
    <audio
      ref={audioRef}
      src={unlocked ? music.src : undefined}
      loop
      preload="none"
      aria-hidden
      playsInline
      title={wedding.data.musicTitle || "Wedding music"}
    />
  );
}

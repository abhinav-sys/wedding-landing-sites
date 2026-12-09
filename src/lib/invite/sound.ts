"use client";

/**
 * Shared invite sound controller for envelope cues, scene ambience, and
 * background music ducking. Audio elements are created lazily so zero audio
 * requests fire before first paint or without user interaction.
 */

const BASE_MUSIC_VOLUME = 0.35;
const DUCKED_MUSIC_VOLUME = 0.15;

let activeCueAudio: HTMLAudioElement | null = null;
let preloadedEnvelopeUrl: string | null = null;
let preloadedAudio: HTMLAudioElement | null = null;
let birdsPlayed = false;

function dispatchDuck(ducked: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("kalash:music-duck", {
      detail: { ducked, targetVolume: ducked ? DUCKED_MUSIC_VOLUME : BASE_MUSIC_VOLUME },
    }),
  );
}

/**
 * Warms only the primary envelope opening cue after first paint so tap playback
 * has zero network latency without preloading loop music or extra SFX.
 */
export function scheduleEnvelopeCuePreload(cueUrl: string) {
  if (typeof window === "undefined" || !cueUrl || preloadedEnvelopeUrl === cueUrl) return;
  preloadedEnvelopeUrl = cueUrl;
  const load = () => {
    try {
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = cueUrl;
      preloadedAudio = audio;
    } catch {
      /* ignore */
    }
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(load, { timeout: 1200 });
  } else {
    window.setTimeout(load, 250);
  }
}

/**
 * Starts the 5.2s mixed envelope-open cue synchronously inside a user gesture.
 * Ducks background music during playback unless `muted` is true.
 */
export function startEnvelopeOpenCue(cueUrl: string, muted: boolean) {
  if (typeof window === "undefined" || muted || !cueUrl) return;
  try {
    if (activeCueAudio) {
      activeCueAudio.pause();
      activeCueAudio = null;
    }
    const cue =
      preloadedAudio && preloadedEnvelopeUrl === cueUrl
        ? preloadedAudio
        : new Audio(cueUrl);
    preloadedAudio = null;
    cue.volume = 1.0;
    cue.currentTime = 0;
    activeCueAudio = cue;

    const cleanup = () => {
      if (activeCueAudio === cue) activeCueAudio = null;
      dispatchDuck(false);
    };
    cue.addEventListener("ended", cleanup, { once: true });
    cue.addEventListener("error", cleanup, { once: true });

    dispatchDuck(true);
    void cue.play().catch(cleanup);
  } catch {
    dispatchDuck(false);
  }
}

/**
 * Stops any active sound effect cue immediately (e.g. tab hidden or mute pressed).
 */
export function stopActiveCues() {
  if (activeCueAudio) {
    try {
      activeCueAudio.pause();
    } catch {
      /* ignore */
    }
    activeCueAudio = null;
    dispatchDuck(false);
  }
}

/**
 * Plays ambient morning birds once when the lotus pond scene enters the viewport.
 */
export function playBirdsAmbienceOnce(url: string, muted: boolean) {
  if (typeof window === "undefined" || muted || birdsPlayed || !url) return;
  if (document.visibilityState === "hidden") return;
  birdsPlayed = true;
  try {
    const birds = new Audio(url);
    birds.volume = 0.12;
    void birds.play().catch(() => {
      /* ignore */
    });
  } catch {
    /* ignore */
  }
}

/**
 * Synchronously triggers background music unlock inside `pointerdown` so Safari/iOS
 * permits later volume ramping (`2.0s` fade-in starting at `rampDelayMs`).
 */
export function unlockBackgroundMusicInGesture(opts?: {
  rampDelayMs?: number;
  rampDurationMs?: number;
}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("kalash:music-unlock", {
      detail: {
        rampDelayMs: opts?.rampDelayMs ?? 2600,
        rampDurationMs: opts?.rampDurationMs ?? 2000,
      },
    }),
  );
}

"use client";

import "@/lib/invite/messages";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildIcsAll, calendarLinks } from "@/lib/calendar";
import { localizeDemoDataForLang } from "@/lib/demo-data";
import { guestMaxParty } from "@/lib/invite/guest";
import { stopActiveCues } from "@/lib/invite/sound";
import { respectDoNotTrack } from "@/lib/invite/track-utils";
import { createT, type Lang } from "@/lib/i18n";
import { isRsvpDeadlinePassed } from "@/lib/rsvp-client";
import type { MealChoice, RsvpRecord, WeddingEvent } from "@/lib/schema";
import { whatsappLink } from "@/lib/utils";
import type {
  CalendarHook,
  CountdownParts,
  CountdownState,
  InviteContextValue,
  InviteProviderValue,
  MusicHook,
  RsvpFields,
  RsvpHook,
  ShareHook,
  TrackFn,
} from "@/lib/invite/contracts";

export { guestMaxParty, sanitizeGuestName, shouldNoindex } from "@/lib/invite/guest";

export type {
  CalendarHook,
  CountdownParts,
  CountdownState,
  Guest,
  InviteContextValue,
  InviteProviderValue,
  MusicHook,
  PublicWedding,
  RsvpFields,
  RsvpHook,
  ShareHook,
  TrackFn,
} from "@/lib/invite/contracts";

const InviteContext = createContext<InviteContextValue | null>(null);
const MusicContext = createContext<MusicHook | null>(null);
const LANG_KEY = "kalash-invite-lang";
const SESSION_KEY = "kalash-session";
const RSVP_EDIT_KEY = "kalash-rsvp-edit";

function musicConsentKey(weddingId: string) {
  return `kalash-music-consent-${weddingId}`;
}

function sessionId(): string {
  if (typeof window === "undefined") return "server";
  const existing = window.sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const id = `s_${Math.random().toString(36).slice(2, 10)}`;
  window.sessionStorage.setItem(SESSION_KEY, id);
  return id;
}

function deviceClass(): "m" | "t" | "d" {
  if (typeof window === "undefined") return "m";
  const w = window.innerWidth;
  if (w < 768) return "m";
  if (w < 1280) return "t";
  return "d";
}

export function computeCountdown(nowMs: number, targetIso: string): CountdownState {
  const target = new Date(targetIso).getTime();
  if (!Number.isFinite(target)) {
    return { parts: { days: 0, hours: 0, minutes: 0, seconds: 0 }, phase: "after" };
  }
  const diff = target - nowMs;
  if (diff <= -12 * 60 * 60 * 1000) {
    return { parts: { days: 0, hours: 0, minutes: 0, seconds: 0 }, phase: "after" };
  }
  if (diff <= 0) {
    return { parts: { days: 0, hours: 0, minutes: 0, seconds: 0 }, phase: "live" };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const parts: CountdownParts = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
  return { parts, phase: "before" };
}

export function buildSharePayload(
  slug: string,
  origin?: string,
  opts?: { groom?: string; bride?: string; text?: string; personalUrl?: string },
) {
  const base =
    origin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://kalash.kalash-weddings.workers.dev");
  const url = opts?.personalUrl || `${base.replace(/\/$/, "")}/w/${slug}`;
  const text =
    opts?.text ||
    (opts?.groom && opts?.bride
      ? `${opts.groom} weds ${opts.bride} — open our wedding invite: ${url}`
      : `You're invited — open our wedding invite: ${url}`);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(text)}`;
  return { url, whatsappHref, shareText: text };
}

export function InviteProvider({
  value,
  children,
}: {
  value: InviteProviderValue;
  children: ReactNode;
}) {
  const siteLanguage = value.wedding.data.language || "both";
  const langLocked = siteLanguage === "en" || siteLanguage === "hi";
  const [lang, setLangState] = useState<Lang>(
    langLocked ? siteLanguage : value.initialLang,
  );

  useEffect(() => {
    if (langLocked) {
      setLangState(siteLanguage);
      return;
    }
    try {
      const urlLang = new URLSearchParams(window.location.search).get("lang");
      if (urlLang === "en" || urlLang === "hi") {
        setLangState(urlLang);
        window.dispatchEvent(new CustomEvent("kalash:lang-change", { detail: urlLang }));
        return;
      }
      const stored = window.localStorage.getItem(LANG_KEY) as Lang | null;
      if (stored === "en" || stored === "hi") setLangState(stored);
    } catch {
      /* ignore */
    }
  }, [langLocked, siteLanguage]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      if (langLocked) return;
      setLangState(next);
      try {
        window.localStorage.setItem(LANG_KEY, next);
        window.dispatchEvent(new CustomEvent("kalash:lang-change", { detail: next }));
      } catch {
        /* ignore */
      }
    },
    [langLocked],
  );

  const t = useMemo(() => createT(lang, value.templateId), [lang, value.templateId]);

  const effectiveWedding = useMemo(() => {
    if (!value.demo || lang !== "hi") return value.wedding;
    return {
      ...value.wedding,
      data: localizeDemoDataForLang(value.wedding.data, lang),
    };
  }, [value.demo, value.wedding, lang]);

  const ctx = useMemo<InviteContextValue>(
    () => ({
      wedding: effectiveWedding,
      templateId: value.templateId,
      slug: value.slug,
      preview: value.preview,
      demo: value.demo,
      guest: value.guest,
      lang,
      setLang,
      t,
    }),
    [effectiveWedding, value.templateId, value.slug, value.preview, value.demo, value.guest, lang, setLang, t],
  );

  const music = useMusicController(ctx);

  return (
    <InviteContext.Provider value={ctx}>
      <MusicContext.Provider value={music}>{children}</MusicContext.Provider>
    </InviteContext.Provider>
  );
}

export function useInvite(): InviteContextValue {
  const ctx = useContext(InviteContext);
  if (!ctx) {
    throw new Error("useInvite must be used within InviteProvider");
  }
  return ctx;
}

export function useCountdown(targetIso: string): CountdownState {
  const [state, setState] = useState<CountdownState>({ parts: null, phase: "before" });

  useEffect(() => {
    const tick = () => setState(computeCountdown(Date.now(), targetIso));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  return state;
}

type FnState = {
  eventId: string;
  eventName: string;
  attending: boolean;
  guests: number;
  mealChoice: MealChoice;
};

function postTrackEvent(
  ctx: Pick<InviteContextValue, "wedding" | "slug" | "preview" | "demo" | "guest">,
  type: Parameters<TrackFn>[0],
) {
  if (ctx.preview || ctx.demo) return;
  if (typeof navigator !== "undefined" && respectDoNotTrack(navigator.doNotTrack)) return;
  const payload = JSON.stringify({
    weddingId: ctx.wedding.id,
    slug: ctx.slug,
    type,
    guestId: ctx.guest?.id,
    sessionId: sessionId(),
    device: deviceClass(),
  });
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/track",
      new Blob([payload], { type: "application/json" }),
    );
    return;
  }
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => undefined);
}

export function useRsvp(): RsvpHook {
  const ctx = useInvite();
  const { wedding, slug, guest, preview } = ctx;
  const events = wedding.data.events || [];
  const deadline = wedding.data.rsvpDeadline;
  const maxParty = guestMaxParty(guest, wedding.data.maxGuestsDefault ?? 10);
  const closed = isRsvpDeadlinePassed(deadline) && !preview;

  const [fields, setFields] = useState<RsvpFields>({
    name: guest?.name || "",
    phone: guest?.phone || "",
    message: "",
    guests: 1,
    mealChoice: "veg",
  });
  const [honeypot, setHoneypot] = useState("");
  const [attending, setAttending] = useState(true);
  const [functions, setFunctions] = useState<FnState[]>(() =>
    events.map((event) => ({
      eventId: event.id,
      eventName: event.name,
      attending: true,
      guests: guest?.maxGuests ? Math.min(guest.maxGuests, 10) : 1,
      mealChoice: "veg" as MealChoice,
    })),
  );
  const [status, setStatus] = useState<RsvpHook["status"]>(closed ? "closed" : "idle");
  const [error, setError] = useState<string | undefined>();
  const [result, setResult] = useState<RsvpRecord | undefined>();
  const [editToken, setEditToken] = useState<string | undefined>();
  const submittingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("edit") || "";
    const fromStore =
      window.localStorage.getItem(`${RSVP_EDIT_KEY}-${wedding.id}`) || "";
    const token = fromUrl || fromStore;
    if (token) setEditToken(token);
  }, [wedding.id]);

  const setField = useCallback(<K extends keyof RsvpFields>(key: K, value: RsvpFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleFunction = useCallback((eventId: string, next: boolean) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, attending: next } : fn)),
    );
  }, []);

  const setFunctionGuests = useCallback(
    (eventId: string, guests: number) => {
      const next = Math.max(1, Math.min(maxParty, guests));
      setFunctions((prev) =>
        prev.map((fn) => (fn.eventId === eventId ? { ...fn, guests: next } : fn)),
      );
    },
    [maxParty],
  );

  const setFunctionMeal = useCallback((eventId: string, meal: MealChoice) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, mealChoice: meal } : fn)),
    );
  }, []);

  const hostDigits = (wedding.data.whatsappNumber || "").replace(/\D/g, "");
  const coupleName = `${wedding.data.groomName} & ${wedding.data.brideName}`;
  const whatsappHref =
    hostDigits.length >= 10
      ? whatsappLink(
          hostDigits,
          `RSVP for ${coupleName}: ${fields.name || "Guest"} — ${attending ? "attending" : "declining"}`,
        )
      : "";

  const submit = useCallback(async () => {
    if (closed && !editToken) {
      setStatus("closed");
      return;
    }
    if (submittingRef.current) return;
    submittingRef.current = true;
    setStatus("submitting");
    setError(undefined);
    try {
      const cappedGuests = Math.max(1, Math.min(maxParty, fields.guests));
      const mappedFunctions = attending
        ? functions
            .filter((fn) => fn.attending)
            .map((fn) => ({
              eventId: fn.eventId,
              eventName: fn.eventName,
              attending: true,
              guests: Math.min(fn.guests, maxParty),
              mealChoice: fn.mealChoice,
            }))
        : [];
      const isDemo =
        ctx.demo ||
        ctx.preview ||
        wedding.id.startsWith("wedding_demo_") ||
        wedding.id.startsWith("preview-");
      if (isDemo) {
        await new Promise((r) => setTimeout(r, 600));
        setResult({
          id: `rsvp_demo_${Date.now()}`,
          weddingId: wedding.id,
          name: fields.name || "Guest",
          guests: cappedGuests,
          phone: fields.phone,
          message: fields.message,
          attending,
          mealChoice: fields.mealChoice,
          functions: mappedFunctions,
          editTokenHash: "",
          createdAt: new Date().toISOString(),
        });
        setStatus("success");
        return;
      }
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId: wedding.id,
          slug,
          name: fields.name,
          phone: fields.phone,
          message: fields.message,
          guests: cappedGuests,
          attending,
          mealChoice: fields.mealChoice,
          guestId: guest?.id,
          editToken,
          website: honeypot,
          functions: mappedFunctions,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        rsvp?: RsvpRecord;
        editToken?: string;
      };
      if (!res.ok) throw new Error(json.error || "RSVP failed");
      setResult(json.rsvp);
      if (json.editToken) {
        setEditToken(json.editToken);
        try {
          window.localStorage.setItem(`${RSVP_EDIT_KEY}-${wedding.id}`, json.editToken);
        } catch {
          /* ignore */
        }
      }
      setStatus("success");
      postTrackEvent(ctx, "rsvp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "RSVP failed");
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }, [
    attending,
    closed,
    editToken,
    fields,
    functions,
    guest?.id,
    honeypot,
    maxParty,
    slug,
    ctx,
    wedding.id,
  ]);

  const isFunctionAttending = useCallback(
    (eventId: string) => functions.some((fn) => fn.eventId === eventId && fn.attending),
    [functions],
  );

  const beginEdit = useCallback(() => {
    setStatus("idle");
    setError(undefined);
  }, []);

  return {
    fields,
    setField,
    events,
    attending,
    setAttending,
    toggleFunction,
    setFunctionGuests,
    setFunctionMeal,
    submit,
    status,
    error,
    result,
    editToken,
    whatsappHref,
    maxGuests: maxParty,
    setHoneypot,
    isFunctionAttending,
    beginEdit,
  };
}

export function useShare(): ShareHook {
  const ctx = useInvite();
  const { wedding, slug, t, guest } = ctx;
  const data = wedding.data;
  const payload = useMemo(
    () =>
      buildSharePayload(slug, undefined, {
        groom: data.groomName,
        bride: data.brideName,
        text: t("invite.share.text", {
          groom: data.groomName,
          bride: data.brideName,
        }),
      }),
    [data.brideName, data.groomName, slug, t],
  );

  const share = useCallback(
    async (opts?: { personal?: boolean }): Promise<"native" | "whatsapp" | "copied"> => {
      let url = payload.url;
      if (opts?.personal && guest?.token) {
        const u = new URL(url);
        u.searchParams.set("g", guest.token);
        url = u.toString();
      }
      const text = `${payload.shareText} ${url}`;
      postTrackEvent(ctx, "share");
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: `${data.groomName} weds ${data.brideName}`,
            text: payload.shareText,
            url,
          });
          return "native";
        } catch {
          /* fall through */
        }
      }
      if (opts?.personal === false || !guest?.token) {
        try {
          await navigator.clipboard.writeText(url);
          return "copied";
        } catch {
          window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
          return "whatsapp";
        }
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      return "whatsapp";
    },
    [ctx, data.brideName, data.groomName, guest?.token, payload.shareText, payload.url],
  );

  return { url: payload.url, whatsappHref: payload.whatsappHref, share };
}

function useMusicController(ctx: InviteContextValue): MusicHook {
  const { wedding, preview } = ctx;
  // Editor / ?preview=1: never load or play music.
  const src = preview ? undefined : wedding.data.musicUrl || undefined;
  const [state, setState] = useState<MusicHook["state"]>("off");
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    if (preview) {
      setHasConsent(false);
      setState("off");
      return;
    }
    try {
      const stored = window.localStorage.getItem(musicConsentKey(wedding.id));
      if (stored === "1") {
        setHasConsent(true);
        setState("on");
      } else if (stored === "0") {
        setHasConsent(false);
        setState("off");
      }
    } catch {
      /* ignore */
    }
  }, [preview, wedding.id]);

  const persistConsent = useCallback(
    (allowed: boolean) => {
      if (preview) return;
      setHasConsent(allowed);
      try {
        window.localStorage.setItem(musicConsentKey(wedding.id), allowed ? "1" : "0");
      } catch {
        /* ignore */
      }
    },
    [preview, wedding.id],
  );

  const enable = useCallback(async () => {
    if (preview) return;
    persistConsent(true);
    setState("on");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("kalash:music-unlock"));
    }
    postTrackEvent(ctx, "music_on");
  }, [ctx, persistConsent, preview]);

  const toggle = useCallback(async () => {
    if (preview) return;
    if (!hasConsent) {
      await enable();
      return;
    }
    const next = state === "on" ? "off" : "on";
    persistConsent(next === "on");
    setState(next);
    if (next === "on") {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("kalash:music-unlock"));
      }
      postTrackEvent(ctx, "music_on");
    } else {
      stopActiveCues();
    }
  }, [ctx, enable, hasConsent, persistConsent, preview, state]);

  const decline = useCallback(() => {
    if (preview) return;
    persistConsent(false);
    setState("off");
  }, [persistConsent, preview]);

  return useMemo(
    () => ({ src, state, hasConsent, enable, toggle, decline }),
    [src, state, hasConsent, enable, toggle, decline],
  );
}

export function useMusic(): MusicHook {
  const music = useContext(MusicContext);
  if (!music) {
    throw new Error("useMusic must be used within InviteProvider");
  }
  return music;
}

export function useCalendar(): CalendarHook {
  const { wedding, slug } = useInvite();
  const meta = useMemo(
    () => ({
      coupleTitle: `${wedding.data.groomName} & ${wedding.data.brideName}`,
      description: `Wedding invitation · ${slug}`,
    }),
    [slug, wedding.data.brideName, wedding.data.groomName],
  );

  const eventLinks = useCallback(
    (eventId: string) => {
      const event = wedding.data.events.find((row: WeddingEvent) => row.id === eventId);
      if (!event) return { google: "", outlook: "", ics: "" };
      const links = calendarLinks(event, meta);
      return {
        google: links?.google || "",
        outlook: links?.outlook || "",
        ics: `/api/calendar/${slug}?event=${encodeURIComponent(eventId)}`,
      };
    },
    [meta, slug, wedding.data.events],
  );

  const allIcs = buildIcsAll(wedding.data.events, meta) || "";

  return { eventLinks, allIcs };
}

export function useTrack(): TrackFn {
  const ctx = useInvite();
  const sentView = useRef(false);

  useEffect(() => {
    if (sentView.current || ctx.preview || ctx.demo) return;
    const id = window.requestAnimationFrame(() => {
      sentView.current = true;
      postTrackEvent(ctx, "view");
    });
    return () => window.cancelAnimationFrame(id);
  }, [ctx]);

  return useCallback(
    (type) => {
      postTrackEvent(ctx, type);
    },
    [ctx],
  );
}

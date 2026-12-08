"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { buildIcsAll, calendarLinks } from "@/lib/calendar";
import { createT, type Lang } from "@/lib/i18n";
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
const LANG_KEY = "kalash-invite-lang";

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

export function buildSharePayload(slug: string, origin?: string) {
  const base =
    origin ||
    (typeof window !== "undefined" ? window.location.origin : "https://kalash.site");
  const url = `${base.replace(/\/$/, "")}/w/${slug}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `You're invited — open our wedding invite: ${url}`,
  )}`;
  return { url, whatsappHref };
}

export function InviteProvider({
  value,
  children,
}: {
  value: InviteProviderValue;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(value.initialLang);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_KEY) as Lang | null;
      if (stored === "en" || stored === "hi") setLangState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useMemo(() => createT(lang, value.templateId), [lang, value.templateId]);

  const ctx = useMemo<InviteContextValue>(
    () => ({
      wedding: value.wedding,
      templateId: value.templateId,
      slug: value.slug,
      preview: value.preview,
      demo: value.demo,
      guest: value.guest,
      lang,
      setLang,
      t,
    }),
    [value, lang, setLang, t],
  );

  return <InviteContext.Provider value={ctx}>{children}</InviteContext.Provider>;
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

export function useRsvp(): RsvpHook {
  const { wedding, slug, guest, preview } = useInvite();
  const events = wedding.data.events || [];
  const deadline = wedding.data.rsvpDeadline;
  const closed =
    Boolean(deadline) && new Date(deadline).getTime() < Date.now() && !preview;

  const [fields, setFields] = useState<RsvpFields>({
    name: guest?.name || "",
    phone: guest?.phone || "",
    message: "",
    guests: 1,
    mealChoice: "veg",
  });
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

  const setField = useCallback(<K extends keyof RsvpFields>(key: K, value: RsvpFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleFunction = useCallback((eventId: string, next: boolean) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, attending: next } : fn)),
    );
  }, []);

  const setFunctionGuests = useCallback((eventId: string, guests: number) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, guests } : fn)),
    );
  }, []);

  const setFunctionMeal = useCallback((eventId: string, meal: MealChoice) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, mealChoice: meal } : fn)),
    );
  }, []);

  const coupleName = `${wedding.data.groomName} & ${wedding.data.brideName}`;
  const whatsappHref = whatsappLink(
    wedding.data.whatsappNumber || "",
    `RSVP for ${coupleName}: ${fields.name || "Guest"} — ${attending ? "attending" : "declining"}`,
  );

  const submit = useCallback(async () => {
    if (closed) {
      setStatus("closed");
      return;
    }
    setStatus("submitting");
    setError(undefined);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId: wedding.id,
          slug,
          name: fields.name,
          phone: fields.phone,
          message: fields.message,
          guests: fields.guests,
          attending,
          mealChoice: fields.mealChoice,
          functions: attending
            ? functions.filter((fn) => fn.attending).map((fn) => ({
                eventId: fn.eventId,
                eventName: fn.eventName,
                attending: true,
                guests: fn.guests,
                mealChoice: fn.mealChoice,
              }))
            : [],
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        rsvp?: RsvpRecord;
        editToken?: string;
      };
      if (!res.ok) throw new Error(json.error || "RSVP failed");
      setResult(json.rsvp);
      setEditToken(json.editToken);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "RSVP failed");
      setStatus("error");
    }
  }, [attending, closed, fields, functions, slug, wedding.id]);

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
  };
}

export function useShare(): ShareHook {
  const { slug } = useInvite();
  const payload = useMemo(() => buildSharePayload(slug), [slug]);

  const share = useCallback(async (): Promise<"native" | "whatsapp" | "copied"> => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Wedding invitation",
          url: payload.url,
        });
        return "native";
      } catch {
        /* fall through */
      }
    }
    try {
      await navigator.clipboard.writeText(payload.url);
      return "copied";
    } catch {
      return "whatsapp";
    }
  }, [payload.url]);

  return { url: payload.url, whatsappHref: payload.whatsappHref, share };
}

export function useMusic(): MusicHook {
  const { wedding } = useInvite();
  const src = wedding.data.musicUrl || undefined;
  const [state, setState] = useState<MusicHook["state"]>("off");
  const [hasConsent, setHasConsent] = useState(false);

  const enable = useCallback(async () => {
    setHasConsent(true);
    setState("on");
  }, []);

  const toggle = useCallback(async () => {
    if (!hasConsent) {
      try {
        await enable();
      } catch {
        setState("blocked");
      }
      return;
    }
    setState((prev) => (prev === "on" ? "off" : "on"));
  }, [enable, hasConsent]);

  return { src, state, hasConsent, enable, toggle };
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
  const { wedding, preview, demo, guest } = useInvite();
  return useCallback(
    (type, meta) => {
      if (preview || demo) return;
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId: wedding.id,
          type,
          guestId: guest?.id,
          meta,
          device:
            typeof window !== "undefined" && window.innerWidth < 768
              ? "m"
              : typeof window !== "undefined" && window.innerWidth < 1280
                ? "t"
                : "d",
          sessionId:
            typeof window !== "undefined"
              ? window.sessionStorage.getItem("kalash-session") ||
                (() => {
                  const id = `s_${Math.random().toString(36).slice(2, 10)}`;
                  window.sessionStorage.setItem("kalash-session", id);
                  return id;
                })()
              : "server",
        }),
      }).catch(() => {
        /* swallow 404 until track 02 adds the route */
      });
    },
    [demo, guest?.id, preview, wedding.id],
  );
}

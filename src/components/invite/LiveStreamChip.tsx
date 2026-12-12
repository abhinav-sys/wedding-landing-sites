"use client";

import { useMemo } from "react";
import { useInvite } from "@/lib/invite";
import { formatDate } from "@/lib/i18n";

function isHttpUrl(raw: string) {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function LiveStreamChip() {
  const { wedding, lang, t } = useInvite();
  const live = wedding.data.livestream;
  const state = useMemo(() => {
    if (!live?.url || !isHttpUrl(live.url)) return null;
    const start = live.startsAt ? new Date(live.startsAt).getTime() : NaN;
    const now = Date.now();
    if (Number.isFinite(start)) {
      const windowMs = 2 * 60 * 60 * 1000;
      if (now >= start - windowMs && now <= start + windowMs * 3) {
        return { mode: "live" as const, url: live.url };
      }
      if (now < start) {
        return {
          mode: "soon" as const,
          url: live.url,
          time: formatDate(live.startsAt!, lang, { timeStyle: "short", dateStyle: undefined }),
        };
      }
    }
    return { mode: "live" as const, url: live.url };
  }, [lang, live]);

  if (!state) return null;

  const label =
    state.mode === "live"
      ? live?.label || t("invite.live.now")
      : t("invite.live.soon", { time: state.time || "" });

  return (
    <a
      href={state.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center rounded-full border border-[rgba(184,128,26,.45)] bg-[#FFF8EA] px-4 text-sm font-semibold text-[var(--kt-maroon-deep,#4A0E1E)]"
    >
      {label}
    </a>
  );
}
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { useInvite, useRsvp } from "@/lib/invite";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

const CelebrateParticles = dynamic(
  () => import("@/components/effects/CelebrateParticles").then((m) => m.CelebrateParticles),
  { ssr: false },
);

/** Compact RSVP: event chips + one guest count + one meal — never a block per event. */
export function RsvpSection() {
  const { wedding, t } = useInvite();
  const rsvp = useRsvp();
  const data = wedding.data;
  if (!data.rsvpEnabled) return null;

  const couple = `${data.groomName} & ${data.brideName}`;
  const deadline = data.rsvpDeadline
    ? formatWeddingDate(
        data.rsvpDeadline.includes("T")
          ? data.rsvpDeadline
          : `${data.rsvpDeadline}T12:00:00`,
      )
    : "";
  const maxGuests = rsvp.maxGuests;

  const syncGuestCount = (n: number) => {
    const next = Math.max(1, Math.min(maxGuests, n));
    rsvp.setField("guests", next);
    for (const ev of rsvp.events) {
      rsvp.setFunctionGuests(ev.id, next);
    }
  };

  const syncMeal = (meal: "veg" | "non_veg" | "jain") => {
    rsvp.setField("mealChoice", meal);
    for (const ev of rsvp.events) {
      rsvp.setFunctionMeal(ev.id, meal);
    }
  };

  return (
    <section data-section="rsvp" className="relative z-[2] pb-16" id="rsvp">
      <div className="relative h-[260px] overflow-hidden">
        <Image
          src="/templates/royal-temple/scenes/s6-lotus-pond-m-1080w.avif"
          alt=""
          fill
          unoptimized
          className="object-cover"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, transparent 40%, #FFF6E5 100%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-10 px-4 text-center">
          <p className="rt-eyebrow text-[var(--kt-maroon)]">{t("rt.rsvp.eyebrow")}</p>
          <h2 className="rt-h2 mx-auto mt-2 max-w-[320px] text-[36px] text-[var(--kt-maroon-deep)]">
            {t("rt.rsvp.title")}
          </h2>
          {deadline && (
            <p
              className="mx-auto mt-3 inline-flex rounded-full bg-[#FFF6E5] px-3.5 py-1 text-[12px] tracking-[0.14em] text-[var(--kt-gold-text)] xl:text-[13px]"
              style={{ fontFamily: "var(--font-cinzel-label), serif" }}
            >
              {t("rt.rsvp.deadline", { date: deadline })}
            </p>
          )}
        </div>
      </div>

      <div className="relative z-[2] mx-auto -mt-12 max-w-[342px] px-4 xl:grid xl:max-w-[1200px] xl:grid-cols-12 xl:gap-8 xl:px-20">
        <div className="rt-card relative mx-auto w-full p-6 shadow-[var(--kt-shadow-lift)] xl:col-span-7 xl:max-w-[640px] xl:justify-self-end">
          {rsvp.status === "closed" ? (
            <p className="text-center text-[var(--kt-maroon-deep)]">
              {t("rt.rsvp.closed", { couple })}
            </p>
          ) : rsvp.status === "success" ? (
            <div className="relative text-center">
              <CelebrateParticles theme={THEMES["royal-temple"]} maxCount={24} />
              <svg viewBox="0 0 64 72" width={56} height={64} className="mx-auto" aria-hidden>
                <path
                  d="M20 58c0 6 5 10 12 10s12-4 12-10c0-5-3-8-7-12 5-3 8-8 8-14 0-10-7-16-13-16s-13 6-13 16c0 6 3 11 8 14-4 4-7 7-7 12z"
                  fill="#F2C45A"
                  stroke="#B8801A"
                  strokeWidth="1"
                />
                <circle cx="32" cy="16" r="4" fill="#FFF2D6" stroke="#B8801A" />
              </svg>
              <h3
                className="mt-3 text-[28px] font-semibold text-[var(--kt-maroon-deep)]"
                style={{ fontFamily: "var(--font-cormorant), serif" }}
              >
                {t("rt.rsvp.thanks", { name: rsvp.fields.name || "friend" })}
              </h3>
              <p className="rt-body mx-auto mt-2">
                {rsvp.attending ? t("rt.rsvp.confirmedBody") : t("rt.rsvp.declinedBody")}
              </p>
              <button
                type="button"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center px-3 text-sm text-[var(--kt-maroon)] underline"
                onClick={() => window.location.reload()}
              >
                {t("rt.rsvp.edit")}
              </button>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void rsvp.submit();
              }}
            >
              <label className="block">
                <span className="rt-eyebrow">{t("rt.rsvp.name")}</span>
                <input
                  required
                  value={rsvp.fields.name}
                  onChange={(e) => rsvp.setField("name", e.target.value)}
                  className="mt-1 h-[52px] w-full rounded-[14px] border border-[rgba(184,128,26,.45)] bg-[#FFFDF6] px-3 text-[16px] text-[var(--kt-ink)]"
                />
              </label>
              <label className="block">
                <span className="rt-eyebrow">{t("rt.rsvp.phone")}</span>
                <input
                  value={rsvp.fields.phone}
                  onChange={(e) => rsvp.setField("phone", e.target.value)}
                  className="mt-1 h-[52px] w-full rounded-[14px] border border-[rgba(184,128,26,.45)] bg-[#FFFDF6] px-3 text-[16px]"
                />
              </label>

              <div
                className="flex gap-2 rounded-full border border-[rgba(184,128,26,.35)] p-1"
                role="group"
                aria-label="Attendance"
              >
                <button
                  type="button"
                  className="h-[52px] flex-1 rounded-full text-[14px] font-semibold"
                  style={{
                    background: rsvp.attending
                      ? "linear-gradient(180deg,#7A1F2B,#4A0E1E)"
                      : "transparent",
                    color: rsvp.attending ? "#FFF2D6" : "#7A1F2B",
                  }}
                  onClick={() => rsvp.setAttending(true)}
                >
                  {t("rt.rsvp.accept")}
                </button>
                <button
                  type="button"
                  className="h-[52px] flex-1 rounded-full text-[14px] font-semibold"
                  style={{
                    background: !rsvp.attending
                      ? "linear-gradient(180deg,#7A1F2B,#4A0E1E)"
                      : "transparent",
                    color: !rsvp.attending ? "#FFF2D6" : "#7A1F2B",
                  }}
                  onClick={() => rsvp.setAttending(false)}
                >
                  {t("rt.rsvp.decline")}
                </button>
              </div>

              {rsvp.attending && (
                <div className="space-y-4">
                  {rsvp.events.length > 0 && (
                    <div>
                      <p className="rt-eyebrow mb-2">{t("rt.rsvp.events")}</p>
                      <div className="flex flex-wrap gap-2" role="group" aria-label="Events">
                        {rsvp.events.map((ev) => (
                          <EventChip
                            key={ev.id}
                            label={ev.name}
                            eventId={ev.id}
                            toggleFunction={rsvp.toggleFunction}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="rt-eyebrow mb-2">{t("rt.rsvp.guests")}</p>
                    <div className="flex items-center justify-center gap-4">
                      <button
                        type="button"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(184,128,26,.45)] text-lg"
                        aria-label="Fewer guests"
                        onClick={() => syncGuestCount((rsvp.fields.guests || 1) - 1)}
                      >
                        −
                      </button>
                      <span className="min-w-[2ch] text-center text-[22px] font-semibold text-[var(--kt-maroon-deep)]">
                        {rsvp.fields.guests || 1}
                      </span>
                      <button
                        type="button"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(184,128,26,.45)] text-lg"
                        aria-label="More guests"
                        onClick={() => syncGuestCount((rsvp.fields.guests || 1) + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="rt-eyebrow mb-2">{t("rt.rsvp.meal")}</p>
                    <div className="flex flex-wrap gap-2">
                      {(["veg", "non_veg", "jain"] as const).map((meal) => (
                        <button
                          key={meal}
                          type="button"
                          className="h-11 min-w-[72px] flex-1 rounded-full px-3 text-sm font-medium"
                          style={{
                            background:
                              rsvp.fields.mealChoice === meal ? "#F2C45A" : "transparent",
                            color: "#4A0E1E",
                            border: "1px solid rgba(184,128,26,.45)",
                          }}
                          onClick={() => syncMeal(meal)}
                        >
                          {meal === "non_veg"
                            ? t("rt.rsvp.mealNonVeg")
                            : meal === "jain"
                              ? t("rt.rsvp.mealJain")
                              : t("rt.rsvp.mealVeg")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <label className="block">
                <span className="rt-eyebrow">{t("rt.rsvp.note")}</span>
                <textarea
                  value={rsvp.fields.message}
                  maxLength={500}
                  onChange={(e) => rsvp.setField("message", e.target.value)}
                  className="mt-1 h-24 w-full rounded-[14px] border border-[rgba(184,128,26,.45)] bg-[#FFFDF6] p-3 text-[16px]"
                />
                <span className="text-[13px] text-[var(--kt-muted)]">
                  {rsvp.fields.message.length}/500
                </span>
              </label>

              {rsvp.error && (
                <p className="text-[13px] text-[var(--kt-crimson)]" role="alert">
                  {rsvp.error}
                </p>
              )}
              <p className="kt-visually-hidden" aria-live="polite">
                {rsvp.status}
              </p>

              <button
                type="submit"
                disabled={rsvp.status === "submitting"}
                className="rt-pill-primary h-[52px] w-full"
              >
                {t("rt.rsvp.send")}
              </button>
              {rsvp.whatsappHref && (
                <a href={rsvp.whatsappHref} className="rt-pill-secondary mt-2 flex h-[52px] w-full">
                  {t("rt.rsvp.whatsapp")}
                </a>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function EventChip({
  label,
  eventId,
  toggleFunction,
}: {
  label: string;
  eventId: string;
  toggleFunction: (eventId: string, attending: boolean) => void;
}) {
  const [on, setOn] = useState(true);
  return (
    <button
      type="button"
      aria-pressed={on}
      className="h-11 rounded-full px-4 text-[13px] font-semibold"
      style={{
        background: on ? "linear-gradient(180deg,#7A1F2B,#4A0E1E)" : "#FFFDF6",
        color: on ? "#FFF2D6" : "#7A1F2B",
        border: "1px solid rgba(184,128,26,.45)",
      }}
      onClick={() => {
        const next = !on;
        setOn(next);
        toggleFunction(eventId, next);
      }}
    >
      {label}
    </button>
  );
}

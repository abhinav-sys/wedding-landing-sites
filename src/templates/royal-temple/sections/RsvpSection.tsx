"use client";

import Image from "next/image";
import { useInvite, useRsvp } from "@/lib/invite";
import { CelebrateParticles } from "@/components/effects/CelebrateParticles";
import { THEMES } from "@/lib/themes";
import { formatWeddingDate } from "@/lib/utils";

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

  return (
    <section data-section="rsvp" className="relative pb-16" id="rsvp">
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
          <h2 className="rt-h2 mx-auto mt-2 max-w-[320px] text-[36px]">
            {t("rt.rsvp.title")}
          </h2>
          {deadline && (
            <p
              className="mx-auto mt-3 inline-flex rounded-full bg-[#FFF6E5] px-3 py-1 text-[10px] tracking-[0.18em] text-[var(--kt-gold-text)]"
              style={{ fontFamily: "var(--font-cinzel-label), serif" }}
            >
              {t("rt.rsvp.deadline", { date: deadline })}
            </p>
          )}
        </div>
      </div>

      <div className="relative z-[1] mx-auto -mt-12 max-w-[342px] xl:grid xl:max-w-[1200px] xl:grid-cols-12 xl:gap-8 xl:px-20">
        <div className="rt-card relative mx-auto w-full p-6 shadow-[var(--kt-shadow-lift)] xl:col-span-7 xl:max-w-[640px] xl:justify-self-end">
          {rsvp.status === "closed" ? (
            <p className="text-center text-[var(--kt-maroon-deep)]">
              {t("rt.rsvp.closed", { couple })}
            </p>
          ) : rsvp.status === "success" ? (
            <div className="relative text-center">
              <CelebrateParticles theme={THEMES["royal-temple"]} maxCount={24} />
              <Image
                src="/templates/royal-temple/layers/motif-kalash.png"
                alt=""
                width={64}
                height={64}
                unoptimized
                className="mx-auto"
              />
              <h3
                className="mt-3 text-[28px] font-semibold text-[var(--kt-maroon-deep)]"
                style={{ fontFamily: "var(--font-cormorant), serif" }}
              >
                {t("rt.rsvp.thanks", { name: rsvp.fields.name || "friend" })}
              </h3>
              <p className="rt-body mx-auto mt-2">
                {rsvp.attending ? "See you at the celebrations." : "We'll miss you — thank you for letting us know."}
              </p>
              <button
                type="button"
                className="mt-4 text-sm text-[var(--kt-maroon)] underline"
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
                <ul className="space-y-3 xl:grid xl:grid-cols-2 xl:gap-3 xl:space-y-0">
                  {rsvp.events.map((ev) => (
                    <li key={ev.id} className="rounded-2xl border border-[rgba(184,128,26,.25)] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[15px] font-medium text-[var(--kt-ink)]">{ev.name}</span>
                        <button
                          type="button"
                          className="rounded-full border border-[var(--kt-maroon)] px-3 py-1 text-xs"
                          onClick={() => rsvp.toggleFunction(ev.id, true)}
                        >
                          On
                        </button>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="flex h-11 w-11 items-center justify-center rounded-full border"
                          onClick={() =>
                            rsvp.setFunctionGuests(ev.id, Math.max(1, (rsvp.fields.guests || 1) - 1))
                          }
                        >
                          −
                        </button>
                        <span>{rsvp.fields.guests}</span>
                        <button
                          type="button"
                          className="flex h-11 w-11 items-center justify-center rounded-full border"
                          onClick={() =>
                            rsvp.setFunctionGuests(
                              ev.id,
                              Math.min(data.maxGuestsDefault || 10, (rsvp.fields.guests || 1) + 1),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(["veg", "non_veg", "jain"] as const).map((meal) => (
                          <button
                            key={meal}
                            type="button"
                            className="h-10 rounded-full px-3 text-sm"
                            style={{
                              background:
                                rsvp.fields.mealChoice === meal ? "#F2C45A" : "transparent",
                              color: "#4A0E1E",
                              border: "1px solid rgba(184,128,26,.45)",
                            }}
                            onClick={() => {
                              rsvp.setField("mealChoice", meal);
                              rsvp.setFunctionMeal(ev.id, meal);
                            }}
                          >
                            {meal === "non_veg" ? "Non-veg" : meal === "jain" ? "Jain" : "Veg"}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <label className="block">
                <span className="rt-eyebrow">{t("rt.rsvp.note")}</span>
                <textarea
                  value={rsvp.fields.message}
                  maxLength={500}
                  onChange={(e) => rsvp.setField("message", e.target.value)}
                  className="mt-1 h-24 w-full rounded-[14px] border border-[rgba(184,128,26,.45)] bg-[#FFFDF6] p-3 text-[16px]"
                />
                <span className="text-[12px] text-[var(--kt-muted)]">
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

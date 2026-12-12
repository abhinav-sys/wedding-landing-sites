"use client";

import type { ThemeTokens } from "@/lib/themes";
import { mealChoiceLabels } from "@/lib/rsvp-client";
import { useInvite, useRsvp } from "@/lib/invite";

export function GenericRsvp({ theme }: { theme: ThemeTokens }) {
  const { t } = useInvite();
  const rsvp = useRsvp();
  const border = `${theme.gold}55`;

  if (rsvp.status === "closed") {
    return (
      <p className="text-sm" style={{ color: theme.brown }}>
        {t("invite.rsvp.closed")}
      </p>
    );
  }

  if (rsvp.status === "success") {
    return (
      <div className="text-center">
        <h3 className="text-xl font-semibold" style={{ fontFamily: theme.fontDisplay }}>
          {t("invite.rsvp.thanks", { name: rsvp.fields.name || "friend" })}
        </h3>
        {rsvp.editToken && (
          <button type="button" className="mt-4 min-h-11 text-sm underline" onClick={rsvp.beginEdit}>
            {t("invite.rsvp.edit")}
          </button>
        )}
      </div>
    );
  }

  return (
    <form
      className="relative space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void rsvp.submit();
      }}
      aria-busy={rsvp.status === "submitting"}
    >
      <label className="sr-only">
        Leave blank
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          onChange={(e) => rsvp.setHoneypot(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Your name</span>
        <input
          required
          className="min-h-11 w-full rounded-xl border px-3 text-base"
          style={{ borderColor: border, color: theme.brown }}
          value={rsvp.fields.name}
          onChange={(e) => rsvp.setField("name", e.target.value)}
        />
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          className="min-h-11 flex-1 rounded-full border px-3 text-sm font-semibold"
          style={{
            borderColor: border,
            background: rsvp.attending ? theme.brown : "transparent",
            color: rsvp.attending ? theme.ivory : theme.brown,
          }}
          aria-pressed={rsvp.attending}
          onClick={() => rsvp.setAttending(true)}
        >
          Joyfully accepts
        </button>
        <button
          type="button"
          className="min-h-11 flex-1 rounded-full border px-3 text-sm font-semibold"
          style={{
            borderColor: border,
            background: !rsvp.attending ? theme.brown : "transparent",
            color: !rsvp.attending ? theme.ivory : theme.brown,
          }}
          aria-pressed={!rsvp.attending}
          onClick={() => rsvp.setAttending(false)}
        >
          Regretfully declines
        </button>
      </div>
      {rsvp.attending && rsvp.events.length > 0 && (
        <ul className="space-y-2">
          {rsvp.events.map((ev) => {
            const on = rsvp.isFunctionAttending(ev.id);
            return (
              <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{ev.name}</span>
                <button
                  type="button"
                  className="min-h-11 rounded-full border px-3"
                  style={{ borderColor: border, background: on ? `${theme.gold}44` : undefined }}
                  aria-pressed={on}
                  onClick={() => rsvp.toggleFunction(ev.id, !on)}
                >
                  {on ? "Attending" : "Skip"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {rsvp.attending && (
        <div className="flex items-center gap-3">
          <span className="text-sm">Guests</span>
          <button
            type="button"
            aria-label="Fewer guests"
            className="flex h-11 w-11 items-center justify-center rounded-full border"
            style={{ borderColor: border }}
            onClick={() => {
              const next = Math.max(1, rsvp.fields.guests - 1);
              rsvp.setField("guests", next);
              for (const ev of rsvp.events) rsvp.setFunctionGuests(ev.id, next);
            }}
          >
            −
          </button>
          <span aria-live="polite">{rsvp.fields.guests}</span>
          <button
            type="button"
            aria-label="More guests"
            className="flex h-11 w-11 items-center justify-center rounded-full border"
            style={{ borderColor: border }}
            onClick={() => {
              const next = Math.min(rsvp.maxGuests, rsvp.fields.guests + 1);
              rsvp.setField("guests", next);
              for (const ev of rsvp.events) rsvp.setFunctionGuests(ev.id, next);
            }}
          >
            +
          </button>
        </div>
      )}
      {rsvp.attending && (
        <div className="flex flex-wrap gap-2">
          {(["veg", "non_veg", "jain"] as const).map((meal) => (
            <button
              key={meal}
              type="button"
              className="min-h-10 rounded-full border px-3 text-sm"
              style={{
                borderColor: border,
                background: rsvp.fields.mealChoice === meal ? theme.gold : "transparent",
              }}
              aria-pressed={rsvp.fields.mealChoice === meal}
              onClick={() => {
                rsvp.setField("mealChoice", meal);
                for (const ev of rsvp.events) rsvp.setFunctionMeal(ev.id, meal);
              }}
            >
              {mealChoiceLabels[meal]}
            </button>
          ))}
        </div>
      )}
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Blessing or note</span>
        <textarea
          className="min-h-[96px] w-full rounded-xl border px-3 py-2 text-base"
          style={{ borderColor: border, color: theme.brown }}
          maxLength={500}
          value={rsvp.fields.message}
          onChange={(e) => rsvp.setField("message", e.target.value)}
        />
      </label>
      {rsvp.error && (
        <p className="text-sm text-red-800" role="alert">
          {rsvp.error}
        </p>
      )}
      <button
        type="submit"
        disabled={rsvp.status === "submitting"}
        className="min-h-11 w-full rounded-full px-4 text-sm font-semibold"
        style={{ background: theme.brown, color: theme.ivory }}
      >
        {t("invite.rsvp.submit")}
      </button>
      {rsvp.whatsappHref && (
        <a
          href={rsvp.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center text-sm underline"
        >
          {t("invite.rsvp.whatsApp")}
        </a>
      )}
    </form>
  );
}
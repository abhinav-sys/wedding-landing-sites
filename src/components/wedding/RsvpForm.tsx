"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { MealChoice, WeddingEvent } from "@/lib/schema";
import { mealChoiceLabels } from "@/lib/rsvp-client";
import type { ThemeTokens } from "@/lib/themes";
import { whatsappLink } from "@/lib/utils";

type FunctionState = {
  eventId: string;
  eventName: string;
  attending: boolean;
  guests: number;
  mealChoice: MealChoice;
};

const MEAL_OPTIONS: MealChoice[] = ["veg", "non_veg", "jain"];

function fieldStyle(theme: ThemeTokens) {
  return {
    borderColor: `${theme.gold}88`,
    color: theme.brown,
  } as const;
}

export function RsvpForm({
  weddingId,
  slug,
  theme,
  whatsappNumber,
  message,
  events = [],
}: {
  weddingId?: string;
  slug?: string;
  theme: ThemeTokens;
  whatsappNumber?: string;
  message?: string;
  events?: WeddingEvent[];
}) {
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [attending, setAttending] = useState(true);
  const [mealChoice, setMealChoice] = useState<MealChoice>("veg");
  const [functions, setFunctions] = useState<FunctionState[]>([]);
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setFunctions(
      events.map((event) => ({
        eventId: event.id,
        eventName: event.name,
        attending: true,
        guests: 1,
        mealChoice: "veg" as MealChoice,
      })),
    );
  }, [events]);

  const selectedFunctions = useMemo(
    () => functions.filter((fn) => fn.attending),
    [functions],
  );

  function updateFunction(eventId: string, patch: Partial<FunctionState>) {
    setFunctions((prev) =>
      prev.map((fn) => (fn.eventId === eventId ? { ...fn, ...patch } : fn)),
    );
  }

  function setDefaultGuests(next: number) {
    setGuests(next);
    setFunctions((prev) =>
      prev.map((fn) => (fn.attending ? { ...fn, guests: next } : fn)),
    );
  }

  function setDefaultMeal(next: MealChoice) {
    setMealChoice(next);
    setFunctions((prev) =>
      prev.map((fn) => (fn.attending ? { ...fn, mealChoice: next } : fn)),
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setErrorMsg("");
    try {
      const payloadFunctions = attending
        ? functions
            .filter((fn) => fn.attending)
            .map((fn) => ({
              eventId: fn.eventId,
              eventName: fn.eventName,
              attending: true,
              guests: fn.guests,
              mealChoice: fn.mealChoice,
            }))
        : [];

      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId,
          slug,
          name,
          guests,
          phone,
          message: note,
          attending,
          mealChoice,
          functions: payloadFunctions,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || "fail");
      setStatus("done");
      setName("");
      setGuests(1);
      setPhone("");
      setNote("");
      setAttending(true);
      setMealChoice("veg");
      setFunctions((prev) =>
        prev.map((fn) => ({
          ...fn,
          attending: true,
          guests: 1,
          mealChoice: "veg",
        })),
      );
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Could not save RSVP.");
    }
  }

  const functionSummary =
    selectedFunctions.length > 0
      ? selectedFunctions.map((fn) => fn.eventName).join(", ")
      : "overall";

  const wa =
    whatsappNumber &&
    whatsappLink(
      whatsappNumber,
      `RSVP for wedding${slug ? ` (${slug})` : ""} — ${name || "Guest"}, ${guests} guest(s), ${mealChoiceLabels[mealChoice]}, ${attending ? `attending: ${functionSummary}` : "not attending"}. ${note}`,
    );

  const inputClass =
    "w-full border bg-transparent px-3 py-2 text-sm outline-none";

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm opacity-70">{message || "Please confirm your presence"}</p>
      <input
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        className={inputClass}
        style={fieldStyle(theme)}
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setAttending(true)}
          className="flex-1 py-2 text-sm"
          style={{
            background: attending ? theme.cta : "transparent",
            color: attending ? "#fff" : theme.brown,
            border: `1px solid ${theme.gold}88`,
          }}
        >
          Attending
        </button>
        <button
          type="button"
          onClick={() => setAttending(false)}
          className="flex-1 py-2 text-sm"
          style={{
            background: !attending ? theme.terracotta : "transparent",
            color: !attending ? "#fff" : theme.brown,
            border: `1px solid ${theme.gold}88`,
          }}
        >
          Can&apos;t make it
        </button>
      </div>

      {attending && (
        <>
          <label className="block text-xs opacity-70">Guests in your party</label>
          <input
            type="number"
            min={1}
            max={50}
            value={guests}
            onChange={(e) => setDefaultGuests(Number(e.target.value) || 1)}
            className={inputClass}
            style={fieldStyle(theme)}
          />

          <label className="block text-xs opacity-70">Default meal</label>
          <select
            value={mealChoice}
            onChange={(e) => setDefaultMeal(e.target.value as MealChoice)}
            className={inputClass}
            style={fieldStyle(theme)}
          >
            {MEAL_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {mealChoiceLabels[opt]}
              </option>
            ))}
          </select>

          {functions.length > 0 && (
            <fieldset className="space-y-2 border p-3" style={{ borderColor: `${theme.gold}55` }}>
              <legend className="px-1 text-xs uppercase tracking-wide opacity-70">
                Functions
              </legend>
              {functions.map((fn) => (
                <div key={fn.eventId} className="space-y-2 border-b pb-2 last:border-b-0 last:pb-0" style={{ borderColor: `${theme.gold}33` }}>
                  <label className="flex items-center gap-2 text-sm" style={{ color: theme.brown }}>
                    <input
                      type="checkbox"
                      checked={fn.attending}
                      onChange={(e) =>
                        updateFunction(fn.eventId, {
                          attending: e.target.checked,
                          guests: e.target.checked ? guests : fn.guests,
                          mealChoice: e.target.checked ? mealChoice : fn.mealChoice,
                        })
                      }
                    />
                    <span className="font-medium">{fn.eventName}</span>
                  </label>
                  {fn.attending && (
                    <div className="grid grid-cols-2 gap-2 pl-6">
                      <div>
                        <label className="block text-[11px] opacity-60">Guests</label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={fn.guests}
                          onChange={(e) =>
                            updateFunction(fn.eventId, {
                              guests: Number(e.target.value) || 1,
                            })
                          }
                          className={inputClass}
                          style={fieldStyle(theme)}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] opacity-60">Meal</label>
                        <select
                          value={fn.mealChoice}
                          onChange={(e) =>
                            updateFunction(fn.eventId, {
                              mealChoice: e.target.value as MealChoice,
                            })
                          }
                          className={inputClass}
                          style={fieldStyle(theme)}
                        >
                          {MEAL_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {mealChoiceLabels[opt]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>
          )}
        </>
      )}

      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone (optional)"
        className={inputClass}
        style={fieldStyle(theme)}
      />
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Message (optional)"
        rows={3}
        className={inputClass}
        style={fieldStyle(theme)}
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="w-full py-3 text-sm font-medium text-white"
        style={{ background: theme.cta }}
      >
        {status === "saving" ? "Sending…" : "Confirm RSVP"}
      </button>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="block w-full py-3 text-center text-sm font-medium text-white"
          style={{ background: "#25D366" }}
        >
          Send on WhatsApp
        </a>
      )}
      {status === "done" && (
        <p className="text-sm" style={{ color: theme.green }}>
          Thank you — your RSVP is recorded.
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-700">
          {errorMsg && errorMsg !== "fail" ? errorMsg : "Could not save RSVP. Please try again."}
        </p>
      )}
    </form>
  );
}

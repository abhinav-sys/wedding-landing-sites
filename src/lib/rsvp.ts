import {
  MEAL_CHOICES,
  rsvpFunctionSchema,
  type MealChoice,
  type RsvpFunction,
  type RsvpRecord,
  type WeddingEvent,
} from "@/lib/schema";
import { z } from "zod";

export const mealChoiceLabels: Record<MealChoice, string> = {
  veg: "Veg",
  non_veg: "Non-veg",
  jain: "Jain",
};

export const rsvpSubmitFunctionSchema = rsvpFunctionSchema;

export const rsvpSubmitBodySchema = z.object({
  weddingId: z.string().optional(),
  slug: z.string().optional(),
  name: z.string().min(1),
  guests: z.number().int().min(1).max(50),
  phone: z.string().optional(),
  message: z.string().optional(),
  attending: z.boolean().optional().default(true),
  mealChoice: z.enum(MEAL_CHOICES).optional().default("veg"),
  functions: z.array(rsvpSubmitFunctionSchema).optional().default([]),
});

export type RsvpSubmitBody = z.infer<typeof rsvpSubmitBodySchema>;

export type NormalizedRsvpFunctions = {
  mealChoice: MealChoice;
  functions: RsvpFunction[];
};

/**
 * Validate and normalize per-function attendance against a wedding's events.
 * Declining clears functions. When the wedding has events and the guest is
 * attending, at least one function must be attending.
 */
export function normalizeRsvpFunctions(
  events: WeddingEvent[],
  attending: boolean,
  mealChoice: MealChoice,
  functions: RsvpFunction[],
): { ok: true; value: NormalizedRsvpFunctions } | { ok: false; error: string } {
  if (!attending) {
    return { ok: true, value: { mealChoice, functions: [] } };
  }

  if (events.length === 0) {
    return { ok: true, value: { mealChoice, functions: [] } };
  }

  const byId = new Map(events.map((e) => [e.id, e]));
  const normalized: RsvpFunction[] = [];

  for (const fn of functions) {
    const event = byId.get(fn.eventId);
    if (!event) {
      return { ok: false, error: `Unknown event: ${fn.eventId}` };
    }
    if (!fn.attending) continue;
    normalized.push({
      eventId: event.id,
      eventName: event.name,
      attending: true,
      guests: fn.guests,
      mealChoice: fn.mealChoice,
    });
  }

  if (normalized.length === 0) {
    return {
      ok: false,
      error: "Select at least one function you will attend",
    };
  }

  return { ok: true, value: { mealChoice, functions: normalized } };
}

export type EventRsvpStats = {
  eventId: string;
  eventName: string;
  responses: number;
  guests: number;
  meals: Record<MealChoice, number>;
};

export function summarizeRsvpFunctions(
  rsvps: RsvpRecord[],
  events: WeddingEvent[],
): EventRsvpStats[] {
  const stats = new Map<string, EventRsvpStats>();

  for (const event of events) {
    stats.set(event.id, {
      eventId: event.id,
      eventName: event.name,
      responses: 0,
      guests: 0,
      meals: { veg: 0, non_veg: 0, jain: 0 },
    });
  }

  for (const rsvp of rsvps) {
    if (!rsvp.attending) continue;
    const rows =
      rsvp.functions.length > 0
        ? rsvp.functions.filter((f) => f.attending)
        : events.length === 0
          ? []
          : [];

    for (const fn of rows) {
      let entry = stats.get(fn.eventId);
      if (!entry) {
        entry = {
          eventId: fn.eventId,
          eventName: fn.eventName,
          responses: 0,
          guests: 0,
          meals: { veg: 0, non_veg: 0, jain: 0 },
        };
        stats.set(fn.eventId, entry);
      }
      entry.responses += 1;
      entry.guests += fn.guests;
      entry.meals[fn.mealChoice] += fn.guests;
      if (entry.eventName !== fn.eventName && !events.some((e) => e.id === fn.eventId)) {
        entry.eventName = fn.eventName;
      }
    }
  }

  const ordered = events
    .map((e) => stats.get(e.id)!)
    .filter(Boolean);

  for (const [id, entry] of stats) {
    if (!events.some((e) => e.id === id) && entry.responses > 0) {
      ordered.push(entry);
    }
  }

  return ordered;
}

export function formatFunctionsList(rsvp: RsvpRecord): string {
  return rsvp.functions
    .filter((f) => f.attending)
    .map((f) => f.eventName)
    .join("; ");
}

export function formatPerFunctionGuests(rsvp: RsvpRecord): string {
  return rsvp.functions
    .filter((f) => f.attending)
    .map((f) => String(f.guests))
    .join("; ");
}

export function formatPerFunctionMeals(rsvp: RsvpRecord): string {
  return rsvp.functions
    .filter((f) => f.attending)
    .map((f) => mealChoiceLabels[f.mealChoice])
    .join("; ");
}

import { describe, expect, it } from "vitest";
import { rsvpSchema, type WeddingEvent } from "@/lib/schema";
import {
  clampRsvpGuestCounts,
  isRsvpDeadlinePassed,
  normalizeRsvpFunctions,
  rsvpSubmitBodySchema,
  sanitizeGuestName,
  summarizeRsvpFunctions,
} from "@/lib/rsvp";
import type { GuestRecord } from "@/lib/schema";

const events: WeddingEvent[] = [
  {
    id: "e1",
    name: "Haldi",
    date: "2027-02-12",
    time: "10:00 AM",
    venue: "Home",
    mapLink: "",
    dressCode: "",
    description: "",
  },
  {
    id: "e2",
    name: "Wedding",
    date: "2027-02-14",
    time: "6:30 PM",
    venue: "Courtyard",
    mapLink: "",
    dressCode: "",
    description: "",
  },
];

describe("rsvpSchema", () => {
  it("defaults mealChoice and functions for legacy rows", () => {
    const parsed = rsvpSchema.parse({
      id: "rsvp_1",
      weddingId: "w1",
      name: "Asha",
      guests: 2,
      attending: true,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    expect(parsed.mealChoice).toBe("veg");
    expect(parsed.functions).toEqual([]);
    expect(parsed.phone).toBe("");
  });
});

describe("normalizeRsvpFunctions", () => {
  it("requires at least one attending function when events exist", () => {
    const result = normalizeRsvpFunctions(events, true, "veg", []);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/at least one function/i);
    }
  });

  it("rejects unknown event ids", () => {
    const result = normalizeRsvpFunctions(events, true, "veg", [
      {
        eventId: "missing",
        eventName: "Nope",
        attending: true,
        guests: 2,
        mealChoice: "jain",
      },
    ]);
    expect(result.ok).toBe(false);
  });

  it("snapshots event names from wedding data", () => {
    const result = normalizeRsvpFunctions(events, true, "non_veg", [
      {
        eventId: "e1",
        eventName: "Old Haldi Name",
        attending: true,
        guests: 3,
        mealChoice: "jain",
      },
      {
        eventId: "e2",
        eventName: "Wedding",
        attending: false,
        guests: 3,
        mealChoice: "veg",
      },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.functions).toEqual([
        {
          eventId: "e1",
          eventName: "Haldi",
          attending: true,
          guests: 3,
          mealChoice: "jain",
        },
      ]);
    }
  });

  it("clears functions when declining", () => {
    const result = normalizeRsvpFunctions(events, false, "veg", [
      {
        eventId: "e1",
        eventName: "Haldi",
        attending: true,
        guests: 2,
        mealChoice: "veg",
      },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.functions).toEqual([]);
    }
  });

  it("allows overall-only RSVP when wedding has no events", () => {
    const result = normalizeRsvpFunctions([], true, "veg", []);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.functions).toEqual([]);
    }
  });
});

describe("sanitizeGuestName via schema", () => {
  it("rejects empty after sanitise", () => {
    expect(() =>
      rsvpSubmitBodySchema.parse({ slug: "x", name: "   ", guests: 1 }),
    ).toThrow();
  });

  it("strips script-like input", () => {
    expect(() =>
      rsvpSubmitBodySchema.parse({ slug: "x", name: "<img onerror=x>", guests: 1 }),
    ).toThrow();
    expect(sanitizeGuestName("<script>alert(1)</script>")).not.toContain("<");
    expect(sanitizeGuestName("Rohan <b>X</b>")).toBe("Rohan X");
  });
});

describe("clampRsvpGuestCounts", () => {
  const guest = {
    id: "g1",
    weddingId: "w",
    name: "A",
    token: "a".repeat(24),
    maxGuests: 2,
    createdAt: "",
  } as GuestRecord;

  it("caps guests to guest row max", () => {
    const out = clampRsvpGuestCounts(
      {
        guests: 9,
        guestId: guest.id,
        functions: [
          {
            eventId: "e1",
            eventName: "Haldi",
            attending: true,
            guests: 9,
            mealChoice: "veg",
          },
        ],
      },
      guest,
      10,
    );
    expect(out.guests).toBe(2);
    expect(out.functions[0].guests).toBe(2);
  });
});

describe("isRsvpDeadlinePassed", () => {
  it("uses end of IST day for date-only deadlines", () => {
    expect(isRsvpDeadlinePassed("2027-01-01", new Date("2027-01-02T12:00:00+05:30").getTime())).toBe(
      true,
    );
    expect(isRsvpDeadlinePassed("2027-01-01", new Date("2027-01-01T10:00:00+05:30").getTime())).toBe(
      false,
    );
  });
});

describe("rsvpSubmitBodySchema", () => {
  it("parses meal and functions with defaults", () => {
    const body = rsvpSubmitBodySchema.parse({
      slug: "demo",
      name: "Ravi",
      guests: 2,
    });
    expect(body.mealChoice).toBe("veg");
    expect(body.functions).toEqual([]);
    expect(body.attending).toBe(true);
  });
});

describe("summarizeRsvpFunctions", () => {
  it("aggregates guests and meals per event", () => {
    const rsvps = [
      rsvpSchema.parse({
        id: "1",
        weddingId: "w",
        name: "A",
        guests: 2,
        attending: true,
        mealChoice: "veg",
        functions: [
          {
            eventId: "e1",
            eventName: "Haldi",
            attending: true,
            guests: 2,
            mealChoice: "veg",
          },
          {
            eventId: "e2",
            eventName: "Wedding",
            attending: true,
            guests: 2,
            mealChoice: "non_veg",
          },
        ],
        createdAt: "2026-01-01T00:00:00.000Z",
      }),
      rsvpSchema.parse({
        id: "2",
        weddingId: "w",
        name: "B",
        guests: 1,
        attending: true,
        mealChoice: "jain",
        functions: [
          {
            eventId: "e2",
            eventName: "Wedding",
            attending: true,
            guests: 1,
            mealChoice: "jain",
          },
        ],
        createdAt: "2026-01-01T00:00:00.000Z",
      }),
    ];

    const stats = summarizeRsvpFunctions(rsvps, events);
    expect(stats.find((s) => s.eventId === "e1")).toMatchObject({
      guests: 2,
      responses: 1,
      meals: { veg: 2, non_veg: 0, jain: 0 },
    });
    expect(stats.find((s) => s.eventId === "e2")).toMatchObject({
      guests: 3,
      responses: 2,
      meals: { veg: 0, non_veg: 2, jain: 1 },
    });
  });
});

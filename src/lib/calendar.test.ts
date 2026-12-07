import { describe, expect, it } from "vitest";
import {
  buildIcsAll,
  buildIcsEvent,
  calendarLinks,
  parseEventRange,
} from "@/lib/calendar";
import type { WeddingEvent } from "@/lib/schema";

const baseEvent: WeddingEvent = {
  id: "e1",
  name: "Haldi",
  date: "2027-02-12",
  time: "10:00 AM",
  venue: "Mehta Residence",
  mapLink: "https://maps.google.com/?q=Jaipur",
  dressCode: "Yellows",
  description: "Turmeric blessings",
};

describe("parseEventRange", () => {
  it("parses AM/PM times in Asia/Kolkata with 2h default duration", () => {
    const range = parseEventRange(baseEvent);
    expect(range).not.toBeNull();
    expect(range!.allDay).toBe(false);
    expect(range!.end.getTime() - range!.start.getTime()).toBe(2 * 60 * 60 * 1000);
    // 10:00 IST = 04:30 UTC
    expect(range!.start.getTime()).toBe(Date.parse("2027-02-12T04:30:00.000Z"));
    expect(range!.end.getTime()).toBe(Date.parse("2027-02-12T06:30:00.000Z"));
  });

  it("parses 24h times", () => {
    const range = parseEventRange({ date: "2027-02-14", time: "18:30" });
    expect(range!.start.getTime()).toBe(Date.parse("2027-02-14T13:00:00.000Z"));
  });

  it("treats missing time as all-day", () => {
    const range = parseEventRange({ date: "2027-02-15", time: "" });
    expect(range!.allDay).toBe(true);
  });

  it("returns null for invalid date", () => {
    expect(parseEventRange({ date: "12/02/2027", time: "10:00 AM" })).toBeNull();
  });
});

describe("calendarLinks", () => {
  it("builds Google Outlook and Yahoo URLs", () => {
    const links = calendarLinks(baseEvent, { coupleTitle: "Arjun & Meera" });
    expect(links).not.toBeNull();
    expect(links!.google).toContain("calendar.google.com");
    expect(links!.outlook.toLowerCase()).toContain("outlook");
    expect(links!.yahoo.toLowerCase()).toContain("yahoo");
  });
});

describe("buildIcsEvent / buildIcsAll", () => {
  it("includes DTSTART for a single timed event", () => {
    const ics = buildIcsEvent(baseEvent, { coupleTitle: "Arjun & Meera" });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART");
    expect(ics).toContain("Haldi");
  });

  it("builds a multi-event calendar", () => {
    const ics = buildIcsAll(
      [
        baseEvent,
        { ...baseEvent, id: "e2", name: "Wedding", date: "2027-02-14", time: "6:30 PM" },
      ],
      { coupleTitle: "Arjun & Meera" },
    );
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics!.match(/BEGIN:VEVENT/g)?.length).toBe(2);
  });
});

import { describe, expect, it } from "vitest";
import { parseCardExtractionJson, parseWeddingCardText } from "@/lib/card-import";

describe("wedding card import", () => {
  it("extracts couple, parents, dates, venue, phone, and events from pasted card text", () => {
    const sample = `
      Smt. Sarita Chauhan & Sh. Sanjeev Chauhan
      cordially request the pleasure of your company on the auspicious occasion of
      Akshay Chauhan weds Vanshika Rajput
      D/o Smt. Seema Devi & Sh. Aadesh Rajput
      on Wednesday, 13th January 2027
      Lagan-Sagai 11:00 A.M.
      Lunch 1:00 P.M.
      on Thursday the 14th January 2027
      Ghurchary 10:00 A.M.
      Departure of Barat 2:00 P.M.
      Wedding Venue: Saint Guru Sarai, Meerut Karnal Highway, Budhana
      Contact: 8384091372
    `;
    const patch = parseWeddingCardText(sample);
    expect(patch.groomName).toBe("Akshay Chauhan");
    expect(patch.brideName).toBe("Vanshika Rajput");
    expect(patch.monogram).toBe("A ❖ V");
    expect(patch.groomParents).toContain("Sarita Chauhan");
    expect(patch.brideParents).toContain("Seema Devi");
    expect(patch.venueName).toBe("Saint Guru Sarai");
    expect(patch.whatsappNumber).toBe("918384091372");
    expect(patch.events?.map((e) => e.name)).toContain("Lagan-Sagai");
    expect(patch.events?.map((e) => e.name)).toContain("Ghurchary");
    expect(patch.events?.find((e) => e.name === "Lagan-Sagai")?.date).toBe("2027-01-13");
  });

  it("parses structured JSON from an LLM extraction response", () => {
    const json = '```json\n{"groomName":"Akshay","brideName":"Vanshika","events":[{"name":"Barat","date":"2027-01-14","time":"2:00 PM"}]}\n```';
    const patch = parseCardExtractionJson(json);
    expect(patch?.groomName).toBe("Akshay");
    expect(patch?.brideName).toBe("Vanshika");
    expect(patch?.events?.[0]?.name).toBe("Barat");
  });
});

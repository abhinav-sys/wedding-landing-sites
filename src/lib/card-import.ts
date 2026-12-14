import type { WeddingData, WeddingEvent } from "@/lib/schema";

export type CardImportPatch = Partial<
  Pick<
    WeddingData,
    | "groomName"
    | "brideName"
    | "groomNameHi"
    | "brideNameHi"
    | "monogram"
    | "groomParents"
    | "brideParents"
    | "invitationLine"
    | "weddingDate"
    | "weddingTime"
    | "venueName"
    | "venueAddress"
    | "whatsappNumber"
    | "coupleBio"
    | "rsvpMessage"
    | "events"
    | "cardImageUrl"
  >
>;

const MONTHS: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

const KNOWN_EVENTS: Array<{
  pattern: RegExp;
  label: string;
  hindiName: string;
  accent: WeddingEvent["accent"];
  featured?: boolean;
}> = [
  { pattern: /\b(lagan[-\s]?sagai|lagan|sagai|engagement|ring ceremony)\b/i, label: "Lagan-Sagai", hindiName: "लगन-सगाई", accent: "haldi" },
  { pattern: /\b(haldi|ubtan|chandan)\b/i, label: "Haldi", hindiName: "हल्दी", accent: "haldi" },
  { pattern: /\b(mehendi|mehndi|henna)\b/i, label: "Mehendi", hindiName: "मेहंदी", accent: "mehendi" },
  { pattern: /\b(sangeet|dj night|ladies sangeet)\b/i, label: "Sangeet", hindiName: "संगीत", accent: "sangeet" },
  { pattern: /\b(ghurchary|ghudchadi|ghurchari)\b/i, label: "Ghurchary", hindiName: "घुड़चढ़ी", accent: "sangeet" },
  { pattern: /\b(barat|baraat|departure of barat)\b/i, label: "Barat & Wedding Ceremony", hindiName: "बारात एवं शुभ विवाह", accent: "pheras", featured: true },
  { pattern: /\b(saat phere|pheras|vivah|marriage ceremony)\b/i, label: "Saat Phere", hindiName: "विवाह · सात फेरे", accent: "pheras", featured: true },
  { pattern: /\b(lunch|preeti bhoj|bhoj)\b/i, label: "Lunch", hindiName: "प्रीति भोज", accent: "mehendi" },
  { pattern: /\b(reception|dinner)\b/i, label: "Reception", hindiName: "स्वागत समारोह", accent: "reception" },
];

function parseDateToken(raw: string): string | null {
  const m = raw.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[,\s]+(20\d{2})\b/i,
  );
  if (m) {
    const day = m[1].padStart(2, "0");
    const month = MONTHS[m[2].toLowerCase()];
    if (month) return `${m[3]}-${month}-${day}`;
  }
  const iso = raw.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  return null;
}

function normalizeTime(raw: string): string {
  const m = raw.match(/\b(\d{1,2}(?::\d{2})?)\s*([ap]\.?m\.?)\b/i);
  if (!m) return "";
  const timePart = m[1].includes(":") ? m[1] : `${m[1]}:00`;
  const mer = m[2].replace(/\./g, "").toUpperCase();
  return `${timePart} ${mer}`;
}

function cleanName(raw: string): string {
  return raw
    .replace(/\b(grand\s*s\/o|s\/o|d\/o|smt\.|sh\.|shri|mr\.|ms\.|miss)\b.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Deterministic parser for pasted Indian wedding card text. */
export function parseWeddingCardText(rawText: string): CardImportPatch {
  const text = rawText.replace(/\r/g, "").trim();
  if (!text) return {};

  const patch: CardImportPatch = {};
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Couple names ("Groom weds Bride" first, then "Groom & Bride" excluding parent lines)
  let coupleFound = false;
  for (const line of lines) {
    const wedsLine = line.match(
      /^([A-Z][A-Za-z.\s]{1,40}?)\s+(?:weds|WEDS|Weds)\s+([A-Z][A-Za-z.\s]{1,40})$/,
    );
    if (wedsLine) {
      const g = cleanName(wedsLine[1]);
      const b = cleanName(wedsLine[2]);
      if (g && b) {
        patch.groomName = g;
        patch.brideName = b;
        patch.monogram = `${g[0].toUpperCase()} ❖ ${b[0].toUpperCase()}`;
        coupleFound = true;
        break;
      }
    }
  }
  if (!coupleFound) {
    for (const line of lines) {
      if (/\b(smt\.?|shri|sh\.|mrs\.?|mr\.|s\/o|d\/o)\b/i.test(line)) continue;
      const ampLine = line.match(
        /^([A-Z][A-Za-z.\s]{1,40}?)\s+(?:&|and)\s+([A-Z][A-Za-z.\s]{1,40})$/,
      );
      if (ampLine) {
        const g = cleanName(ampLine[1]);
        const b = cleanName(ampLine[2]);
        if (g && b) {
          patch.groomName = g;
          patch.brideName = b;
          patch.monogram = `${g[0].toUpperCase()} ❖ ${b[0].toUpperCase()}`;
          break;
        }
      }
    }
  }

  // 2. Parents (lines with Smt. / Shri / Sh.)
  const parentLines = lines.filter((l) => /\b(smt\.?|shri|sh\.|mrs\.?)\b/i.test(l) && /&|and/i.test(l));
  if (parentLines[0]) {
    patch.groomParents = parentLines[0].replace(/^D\/o\s*/i, "").trim();
  }
  if (parentLines[1]) {
    patch.brideParents = parentLines[1].replace(/^D\/o\s*/i, "").trim();
  }

  // 3. Phone number (Indian 10-digit mobile)
  const phoneMatch = text.match(/(?:\+?91[\s-]?)?([6-9]\d{9})\b/);
  if (phoneMatch) {
    patch.whatsappNumber = `91${phoneMatch[1]}`;
  }

  // 4. Venue
  const venueLine = lines.find((l) => /(wedding venue|venue\s*:|sarai|haveli|palace|resort|banquet|lawn|hotel)/i.test(l));
  if (venueLine) {
    const cleaned = venueLine.replace(/^.*?(?:wedding venue|venue)\s*[:\-–]\s*/i, "").trim();
    const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
    patch.venueName = parts[0] || cleaned;
    if (parts.length > 1) {
      patch.venueAddress = parts.slice(1).join(", ");
    }
  }

  // 5. Events & dates
  let currentDate = "";
  const events: WeddingEvent[] = [];
  const seenNames = new Set<string>();

  for (const line of lines) {
    const foundDate = parseDateToken(line);
    if (foundDate) currentDate = foundDate;

    for (const def of KNOWN_EVENTS) {
      if (def.pattern.test(line) && !seenNames.has(def.label)) {
        seenNames.add(def.label);
        const time = normalizeTime(line);
        events.push({
          id: `e_${events.length + 1}`,
          name: def.label,
          hindiName: def.hindiName,
          accent: def.accent,
          featured: def.featured,
          date: currentDate || "2027-01-14",
          time,
          venue: patch.venueName || "",
          mapLink: "",
          dressCode: "",
          description: line.slice(0, 140),
        });
      }
    }
  }

  if (events.length > 0) {
    patch.events = events;
    const mainEvent = events.find((e) => e.featured) || events[events.length - 1];
    if (mainEvent?.date) {
      patch.weddingDate = `${mainEvent.date}T19:00:00+05:30`;
    }
    if (mainEvent?.time) {
      patch.weddingTime = `${mainEvent.time} onwards`;
    }
  } else {
    const anyDate = parseDateToken(text);
    if (anyDate) patch.weddingDate = `${anyDate}T19:00:00+05:30`;
  }

  return patch;
}

/** Parse JSON returned by an LLM/Vision model into a safe CardImportPatch. */
export function parseCardExtractionJson(raw: string): CardImportPatch | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    const str = (k: string) =>
      typeof obj[k] === "string" ? (obj[k] as string).trim() : "";

    const patch: CardImportPatch = {};
    if (str("groomName")) patch.groomName = str("groomName");
    if (str("brideName")) patch.brideName = str("brideName");
    if (str("groomNameHi")) patch.groomNameHi = str("groomNameHi");
    if (str("brideNameHi")) patch.brideNameHi = str("brideNameHi");
    if (str("monogram")) patch.monogram = str("monogram");
    if (str("groomParents")) patch.groomParents = str("groomParents");
    if (str("brideParents")) patch.brideParents = str("brideParents");
    if (str("invitationLine")) patch.invitationLine = str("invitationLine");
    if (str("weddingDate")) patch.weddingDate = str("weddingDate");
    if (str("weddingTime")) patch.weddingTime = str("weddingTime");
    if (str("venueName")) patch.venueName = str("venueName");
    if (str("venueAddress")) patch.venueAddress = str("venueAddress");
    if (str("whatsappNumber")) patch.whatsappNumber = str("whatsappNumber");
    if (str("rsvpMessage")) patch.rsvpMessage = str("rsvpMessage");

    if (Array.isArray(obj.events)) {
      const validEvents: WeddingEvent[] = [];
      for (let i = 0; i < obj.events.length; i += 1) {
        const e = obj.events[i] as Record<string, unknown>;
        if (!e || typeof e !== "object") continue;
        const name = typeof e.name === "string" ? e.name.trim() : "";
        const date = typeof e.date === "string" ? e.date.trim() : "";
        if (!name || !date) continue;
        validEvents.push({
          id: `e_${i + 1}`,
          name,
          date,
          time: typeof e.time === "string" ? e.time.trim() : "",
          venue: typeof e.venue === "string" ? e.venue.trim() : "",
          description: typeof e.description === "string" ? e.description.trim() : "",
          hindiName: typeof e.hindiName === "string" ? e.hindiName.trim() : undefined,
          mapLink: "",
          dressCode: "",
        });
      }
      if (validEvents.length > 0) patch.events = validEvents;
    }

    return Object.keys(patch).length > 0 ? patch : null;
  } catch {
    return null;
  }
}

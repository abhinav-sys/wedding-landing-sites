import type { Lang } from "@/lib/i18n";
import type {
  AnalyticsEvent,
  RsvpRecord,
  TemplateId,
  WeddingData,
  WeddingRecord,
} from "@/lib/schema";

export type PublicWedding = Pick<
  WeddingRecord,
  "id" | "slug" | "templateId" | "data" | "paymentStatus" | "published"
>;

export type Guest = {
  id?: string;
  token?: string;
  name: string;
  maxGuests: number;
  language?: Lang;
  phone?: string;
} | null;

export type InviteContextValue = {
  wedding: PublicWedding;
  templateId: TemplateId;
  slug: string;
  preview: boolean;
  demo: boolean;
  guest: Guest;
  lang: Lang;
  setLang(l: Lang): void;
  t(key: string, vars?: Record<string, string | number>): string;
};

export type InviteProviderValue = Omit<InviteContextValue, "lang" | "setLang" | "t"> & {
  initialLang: Lang;
};

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type CountdownState = {
  parts: CountdownParts | null;
  phase: "before" | "live" | "after";
};

export type RsvpFields = {
  name: string;
  phone: string;
  message: string;
  guests: number;
  mealChoice: "veg" | "non_veg" | "jain";
};

export type RsvpHook = {
  fields: RsvpFields;
  setField: <K extends keyof RsvpFields>(key: K, value: RsvpFields[K]) => void;
  events: WeddingData["events"];
  attending: boolean;
  setAttending: (value: boolean) => void;
  toggleFunction: (eventId: string, attending: boolean) => void;
  setFunctionGuests: (eventId: string, guests: number) => void;
  setFunctionMeal: (eventId: string, meal: RsvpFields["mealChoice"]) => void;
  submit(): Promise<void>;
  status: "idle" | "submitting" | "success" | "error" | "closed";
  error?: string;
  result?: RsvpRecord;
  editToken?: string;
  whatsappHref: string;
  maxGuests: number;
  setHoneypot(value: string): void;
  isFunctionAttending(eventId: string): boolean;
  beginEdit(): void;
};

export type ShareHook = {
  url: string;
  whatsappHref: string;
  share(opts?: { personal?: boolean }): Promise<"native" | "whatsapp" | "copied">;
};

export type MusicHook = {
  src?: string;
  state: "off" | "on" | "blocked";
  hasConsent: boolean;
  enable(): Promise<void>;
  toggle(): Promise<void>;
  decline(): void;
};

export type CalendarHook = {
  eventLinks(eventId: string): { google: string; outlook: string; ics: string };
  allIcs: string;
};

export type TrackFn = (
  type: AnalyticsEvent["type"],
  meta?: Record<string, string | number>,
) => void;

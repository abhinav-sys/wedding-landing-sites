import { commonMessages } from "@/lib/i18n/messages/common";

export type Lang = "en" | "hi";

type MessageBag = Record<string, string>;
type ScopedMessages = { en: MessageBag; hi: MessageBag };

const registry = new Map<string, ScopedMessages>();

registerMessages("common", {
  en: { ...commonMessages.en },
  hi: { ...commonMessages.hi },
});

export function registerMessages(scope: string, messages: ScopedMessages) {
  registry.set(scope, messages);
}

function collect(lang: Lang): MessageBag {
  const out: MessageBag = {};
  for (const scoped of registry.values()) {
    Object.assign(out, scoped[lang]);
  }
  return out;
}

function interpolate(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined || vars[key] === null ? `{${key}}` : String(vars[key]),
  );
}

export function createT(lang: Lang, templateId?: string) {
  void templateId;
  // Resolve against the live registry on every call so late registerMessages()
  // (lazy template load) is visible without remounting InviteProvider.
  return (key: string, vars?: Record<string, string | number>) => {
    const bag = collect(lang);
    const raw = bag[key] ?? key;
    return interpolate(raw, vars);
  };
}

export function formatDate(
  iso: string,
  lang: Lang,
  opts?: Intl.DateTimeFormatOptions,
) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "long",
    ...opts,
  }).format(date);
}

export function formatNumber(value: number, lang: Lang, opts?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(lang === "hi" ? "hi-IN" : "en-IN", opts).format(value);
}

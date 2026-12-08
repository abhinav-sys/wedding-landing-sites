/** Guest display-name hygiene for ?to= and greetings (React text only). */
export function sanitizeGuestName(raw: string | undefined | null): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

export function shouldNoindex(search: { g?: string; to?: string }): boolean {
  return Boolean(search.g || search.to);
}

/** Effective party-size cap for RSVP steppers. */
export function guestMaxParty(
  guest: { maxGuests?: number } | null | undefined,
  weddingDefault = 10,
): number {
  const fromGuest =
    typeof guest?.maxGuests === "number" && guest.maxGuests > 0 ? guest.maxGuests : null;
  const base = fromGuest ?? weddingDefault;
  return Math.min(Math.max(1, base), 50);
}
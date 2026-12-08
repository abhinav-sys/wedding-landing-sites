/** Common bot / crawler user-agent fragments (case-insensitive). */
const BOT_UA =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|preview|lighthouse|headlesschrome|bytespider|gptbot|claudebot|semrush|ahrefs/i;

export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return false;
  return BOT_UA.test(ua);
}

export function respectDoNotTrack(dnt: string | null | undefined): boolean {
  return dnt === "1";
}
/** Path segments that must never become wedding slugs. */
export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "dashboard",
  "demo",
  "login",
  "templates",
  "w",
  "r",
  "about",
  "contact",
  "privacy",
  "terms",
  "refunds",
  "media",
]);

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug.trim().toLowerCase());
}

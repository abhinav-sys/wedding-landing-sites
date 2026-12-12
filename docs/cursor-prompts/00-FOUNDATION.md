# TRACK 0 — FOUNDATION (runs FIRST, alone; ~1 Cursor session; then it is FROZEN)

Branch/worktree: `track/foundation` → `..\kalash-wt-foundation`. After it is merged into `cursor/production-saas-6248`, all other tracks branch from that commit. Nothing else starts before this lands.

## Goal
Create the shared skeleton that lets five other Cursor agents work in parallel without touching the same files: design tokens, fonts, schema additions, i18n scaffold, invite "headless" hook contracts with thin working implementations, template registry + dispatcher, guest/analytics persistence, migration, and the QA tools. **No visual redesign in this track** — the app must look and behave exactly as today when this track is done (plus the new tokens/contracts available).

## Ownership (this track only; frozen after merge)
`package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `eslint.config.mjs`, `vitest.config.mts`, `playwright.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/styles/**`, `src/lib/schema.ts`, `src/lib/themes.ts`, `src/lib/demo-data.ts`, `src/lib/store.ts`, `src/lib/store-local.ts`, `src/lib/store-supabase.ts`, `src/lib/i18n/**`, `src/lib/invite/**` (signatures frozen; track 02 may change implementations), `src/components/wedding/WeddingSite.tsx`, `src/app/w/[slug]/page.tsx`, `src/templates/types.ts`, `src/templates/registry.ts`, `src/templates/*/index.tsx` stubs, `supabase/migrations/005_*.sql`, `scripts/qa-*.mjs`, `docs/cursor-prompts/**`.

## Tasks (do in this order; commit after each)

### F1 — Tokens, fonts, base CSS
1. Create `src/styles/kalash-tokens.css` containing EXACTLY the `:root{…}` block from "DESIGN LANGUAGE" below (colour, space, radius, elevation, motion, chrome offsets). Import it first in `src/app/globals.css` (`@import "../styles/kalash-tokens.css";` — check the Tailwind v3/PostCSS import rules; if `@import` order breaks, use `@layer base { … }`). Keep existing `--rt-*` and `--forest/gold` variables untouched (other templates use them).
2. Add Tailwind theme extensions in `tailwind.config.ts`: `colors.kt.{maroon-deep,maroon,crimson,gold,gold-light,marigold,saffron,rose,teal,indigo,plum,cream,parchment,peach,blush,dawn,ink,muted,on-dark,gold-text}` mapped to the CSS variables; `borderRadius.kt-{sm,md,lg,pill}`; `boxShadow.kt-{card,lift}`; `transitionTimingFunction.kt-{out,inout,back}`; `fontFamily.kt-{display,label,body,hindi}`.
3. `src/app/layout.tsx`: add plain **Cinzel** (`next/font/google`, weights 500/600, `variable: "--font-cinzel-label"`, `display:"swap"`). Set `preload:false` on every family NOT used by royal-temple (Great Vibes, Cinzel Decorative, Playfair, Lora, Montserrat, Pinyon, Marcellus SC) so they stop costing first-load bytes on royal-temple. Keep `<html lang="en">`. Remove nothing else.
4. Create `src/styles/base.css` (imported from globals): `html{scroll-behavior:auto}` (Lenis owns it), `:focus-visible` ring (3px gold-light), `.kt-visually-hidden`, `.kt-arch` helpers (`--arch-w`), `.kt-scallop-top`, reduced-motion media query that sets `*{animation-duration:.01ms!important;transition-duration:.01ms!important}` only for decorative classes marked `.kt-anim`.

### F2 — Schema additions (additive, all optional with defaults; zod 4)
In `src/lib/schema.ts` extend `eventSchema` with: `hindiName?: string`, `featured?: boolean`, `accent?: "haldi"|"mehendi"|"sangeet"|"pheras"|"reception"`, `dressPalette?: {name:string,hex:string}[]`, `dressAvoid?: string`, `endTime?: string`. Extend `weddingDataSchema` with:
`brideNameHi?`, `groomNameHi?`, `monogram?` (default derived), `story: { milestones: {id,year,title,body,photoUrl?}[] }` (default `[]`), `family: { groom?: Family, bride?: Family }` where `Family = {parents:string, grandparents?:string, siblings?:string[], relatives?:string[], note?:string, photoUrl?:string}`, `travel: {id,icon:"airport"|"train"|"car"|"hotel"|"parking"|"other",title,text}[]`, `thingsToKnow: {id,icon,title,text}[]` (default `[]`), `hashtag?`, `instagramUrl?`, `rsvpDeadline?: string` (ISO date), `maxGuestsDefault: number` (default 10), `livestream?: {url:string,label?:string,startsAt?:string}`, `defaultLanguage: "en"|"hi"` (default `"en"`; existing `language` keeps meaning: `en|hi|both` where `both` shows the toggle), `privacy: { noindex: boolean (default true), passcodeHash?: string }`, `ogImageUrl?`. Add `GuestRecord` (`id, weddingId, name, phone?, group?, maxGuests, language?, token (24-char nanoid), openedAt?, firstRsvpId?, createdAt`) and `AnalyticsEvent` (`id, weddingId, type: "view"|"open"|"rsvp"|"share"|"music_on"|"calendar"|"map"|"gallery"|"shagun", guestId?, sessionId, device: "m"|"d"|"t", ref?, createdAt`). Add `editTokenHash?` to `rsvpSchema`, and `previousSlugs: string[]` (default `[]`) to `weddingRecordSchema` (slug-change aliases). Keep every existing export; run the existing tests — they must still pass untouched.

### F3 — Persistence (both stores) + migration
`supabase/migrations/005_guests_analytics.sql`: tables `guests` and `analytics_events` (RLS on, service-role only writes; index `(wedding_id, created_at)`, unique `(token)`), `rsvps.edit_token_hash text`. Implement in `store-local.ts` AND `store-supabase.ts` and re-export from `store.ts`: `listGuests(weddingId)`, `createGuests(weddingId, inputs[])` (bulk, dedupe by phone/name, generates tokens), `updateGuest`, `deleteGuest`, `getGuestByToken(slug|weddingId, token)`, `getWeddingByPreviousSlug(slug)` (used by `/w/[slug]` to 301 old slugs to the current one), `isSlugAvailable(slug, exceptWeddingId?)`, `changeSlug(id, newSlug)` (pushes the old slug into `previousSlugs`; reserved words rejected: admin, api, dashboard, demo, login, templates, w, r, about, contact, privacy, terms, refunds, media), `markGuestOpened(id)`, `recordAnalytics(event)` (fire-and-forget safe), `analyticsSummary(weddingId, sinceIso)` → `{views, uniqueVisitors, opens, rsvps, byDay[], byDevice, byGuestOpened}`. Add unit tests in `src/lib/store-local.test.ts` (new `describe`) for tokens, dedupe, summary. Do not alter payment/referral code paths.

### F4 — i18n scaffold
`src/lib/i18n/index.ts`: `type Lang = "en"|"hi"`, `createT(lang, templateId?)`, `registerMessages(scope: string, messages: {en:Record<string,string>, hi:Record<string,string>})`, `formatDate(iso, lang, opts)`, `formatNumber`. `src/lib/i18n/messages/common.ts` with FULL en + hi copy for every string in the "SECTION-BY-SECTION SPEC" below (keys like `loader.cta`, `hero.together`, `events.title`, `rsvp.send`, `rsvp.closed`, `shagun.copy`, `venue.openMaps`, `footer.thanks` …) — Hindi must be natural Devanagari, reviewed for correctness (no machine-literal calques; keep Sanskrit-origin wedding terms). Template-specific strings are registered by each template via `registerMessages("royal-temple", …)` from its own folder (so tracks never edit the common file). Unit tests: key parity en↔hi, no empty strings, interpolation `{name}`.

### F5 — Invite headless layer (`src/lib/invite/`)
Create `contracts.ts` (TypeScript only, FROZEN signatures) and `index.tsx` with working thin implementations that delegate to existing code (`rsvp.ts`, `calendar.ts`, `shagun.ts`, `MusicToggle` logic):
```ts
export type Guest = { id?: string; token?: string; name: string; maxGuests: number; language?: Lang; phone?: string } | null;
export type InviteContextValue = { wedding: PublicWedding; templateId: TemplateId; slug: string; preview: boolean; demo: boolean; guest: Guest; lang: Lang; setLang(l: Lang): void; t(key: string, vars?: Record<string,string|number>): string };
export function InviteProvider(props: { value: Omit<InviteContextValue,"lang"|"setLang"|"t"> & { initialLang: Lang }; children }): JSX.Element;
export function useInvite(): InviteContextValue;
export function useCountdown(targetIso: string): { parts: {days,hours,minutes,seconds} | null; phase: "before"|"live"|"after" }; // parts null until mounted (hydration-safe)
export function useRsvp(): { fields, setField, events, attending, setAttending, toggleFunction, setFunctionGuests, setFunctionMeal, submit(): Promise<void>, status: "idle"|"submitting"|"success"|"error"|"closed", error?: string, result?: RsvpRecord, editToken?: string, whatsappHref: string };
export function useShare(): { url: string; whatsappHref: string; share(): Promise<"native"|"whatsapp"|"copied"> };
export function useMusic(): { src?: string; state: "off"|"on"|"blocked"; hasConsent: boolean; enable(): Promise<void>; toggle(): Promise<void> };
export function useCalendar(): { eventLinks(eventId: string): {google:string; outlook:string; ics:string}; allIcs: string };
export function useTrack(): (type: AnalyticsEvent["type"], meta?: Record<string,string|number>) => void; // no-op in preview/demo
```
`useInvite().t` uses `createT` with `lang`; `setLang` persists to `localStorage` after mount only. `useRsvp` wraps the existing `/api/rsvp` call; `useTrack` posts to `/api/track` (route is created by track 02 — until then the hook must swallow 404 silently). Include vitest tests for `useCountdown` phases (fake timers) and `useShare` URL building.

### F6 — Template registry + dispatcher (no visual change)
`src/templates/types.ts`: `TemplateModule = { id: TemplateId; meta: TemplateMeta; Render: React.ComponentType; registerMessages?(): void }` and `TemplateMeta = { name, hindiName, blurb, religion: "hindu-north"|"hindu-south"|"sikh"|"muslim"|"christian"|"modern", priceTierInr: number, previewCard: string, ogBase?: string, supportsHindi: boolean, status?: "ready"|"preview" }`.
`src/templates/registry.ts`: explicit static map `TEMPLATES: Record<TemplateId, () => Promise<TemplateModule>>` using `dynamic import()` per template (so only the active template's JS ships). Create stub folders `src/templates/{royal-temple,peacock-garden,rajasthani-palace,kerala-temple,minimal-floral,anand-karaj,lotus-pond,mughal-marble}/index.tsx`. Move the current generic page body out of `WeddingSite.tsx` into `src/templates/generic/GenericTemplate.tsx` unchanged; every stub except royal-temple re-exports `GenericTemplate` with its `meta`. `royal-temple/index.tsx` renders exactly what `WeddingSite.tsx` renders today for `isRoyalTemple` (DarshanIntro + cinematic scenes + the generic lower sections). `WeddingSite.tsx` becomes a ≤ 60-line dispatcher: build `InviteProvider` (guest, lang, preview/demo flags) → `await TEMPLATES[id]()` via `next/dynamic`/`React.lazy` → `<Render/>`. Keep the public props of `WeddingSite` identical. Move `TEMPLATE_META` consumers (`/templates`, `/demo`, dashboard) to read from the registry's `meta` via a sync `TEMPLATE_META` re-export in `demo-data.ts` (no behaviour change).
`src/app/w/[slug]/page.tsx`: read `searchParams` (`to` = display name only, `g` = guest token; `lang` = `en|hi`); resolve guest via `getGuestByToken` (token wins; `to` is sanitised: trim, max 40 chars, strip control chars/HTML — rendered as text only); call `markGuestOpened`; pass `guest`, `initialLang` to `WeddingSite`; call `buildInviteMetadata(wedding, guest)` from `src/lib/seo/invite-metadata.ts` — create that file now returning the current metadata (track 05 owns/enhances it afterwards). Mark the route dynamic where needed and make sure the page still works with the local store.

### F7 — Demo data
Extend `demo-data.ts` DEMO_COUPLE with the new fields (Hindi names, 3 milestones, family both sides with 6 relatives each, travel 3 items, thingsToKnow 4, hashtag `#VihaanWedsAnanya`, rsvpDeadline, livestream null, dressPalette for 3 events, `featured` on the Saat Phere event, Hindi event names) matching the copy in the spec below (Vihaan & Ananya, Sharma/Mehta, Jaipur, 12–15 Feb 2027). All placeholder phone/UPI values stay obviously fake (`ananya@upi` style, `+91XXXXXXXXXX`).

### F8 — QA tools (parallel-worktree safe)
Copy `docs/cursor-prompts/tools/{qa-shots.mjs,qa-weight.mjs,serve-prod.mjs}` into `scripts/`. Every script reads the port from the `KALASH_PORT` env var (default 3000) so several worktrees can run side by side. Add npm scripts: `"qa:serve": "node scripts/serve-prod.mjs"`, `"qa:prod": "npm run build && node scripts/serve-prod.mjs"`, `"qa:shots": "node scripts/qa-shots.mjs"`, `"qa:weight": "node scripts/qa-weight.mjs"` (both take an optional URL, and `qa:shots` an output dir: `npm run qa:shots -- http://127.0.0.1:3001/demo/royal-temple qa-out/royal-temple`). Update `playwright.config.ts`: `baseURL` default `http://127.0.0.1:${process.env.KALASH_PORT||3000}`, `webServer.command` = `node scripts/serve-prod.mjs`, same port in `url`. Add `/qa-out/` to `.gitignore`. Both QA scripts need `@playwright/test` and `sharp` (already devDependencies); run `npx playwright install chromium` if needed. Document usage in `README.md` (new "QA" section).

### F9 — Dependencies (ONLY this track edits package.json)
Add anything other tracks need NOW so nobody touches package.json later: `@vercel/og` is NOT needed (Next has `next/og`); add `@fontsource-variable/…` only if you decide to self-host (not required); add `libphonenumber-js` (phone normalisation for guest import), `papaparse` + `@types/papaparse` (guest CSV import), `recharts` is NOT allowed (weight) — use plain SVG. Keep the list minimal and justify each in the commit message.

## Acceptance (must all pass before you stop)
- `npm run typecheck && npm run lint && npm test && npm run build` pass; the new tests pass; old tests untouched.
- `npm run qa:prod` (in a second terminal) then `npm run qa:weight` runs (budget failures are EXPECTED today — this track must not make weight or visuals worse: first-load bytes ≤ the pre-track measurement; record both numbers in the report) and `npm run qa:shots` produces `qa-out/royal-temple/sheet-m.jpg` and `sheet-d.jpg`.
- `/demo/royal-temple`, `/demo/peacock-garden`, `/w/<local slug>` render identically to before (compare qa-shots sheets before/after; zero visual diff beyond font preload changes).
- `/w/<slug>?to=Rohan%20Sharma` renders (guest name available via `useInvite().guest`, not yet displayed); `?g=<bad token>` falls back to no guest without error.
- No secrets in the diff; `.env.local`/`.dev.vars` untouched.
- Report: `docs/track-reports/foundation.md` listing every new file/export, and the exact `git log --oneline` of the track.


---
# REFERENCE APPENDICES (part of this prompt — read them)

Other files you may open in the repo: `docs/cursor-prompts/ART_ASSET_LIST.md`, `docs/design/royal-temple-v2/README.md` + screenshots, `docs/KALASH_MISSING_FEATURES.md`, `docs/REFERENCE_TEARDOWN.md`.

## SHARED CONTEXT (read first — every track gets this block)

**Product.** Kalash (कलश) sells premium animated Indian wedding-invitation websites at ₹999 per site. A couple picks a template, fills a live editor, pays, and shares `/w/<slug>` with guests on WhatsApp. Owner: Saurabh kumar (GitHub account `abhinav-sys` only — never use any other identity; commit with the repo's existing local git identity).

**Repo.** `C:\Users\Aspire7\Desktop\wedding-landing-sites` (Windows, PowerShell). Base branch: `cursor/production-saas-6248`. Stack: Next.js 16 App Router (**read `node_modules/next/dist/docs/` before using any Next API — this is not the Next you know**; see AGENTS.md), React 19, TypeScript, Tailwind 3, GSAP 3 + ScrollTrigger, Lenis, framer-motion 15, zod 4, Supabase (or the local JSON store `.data/`), vitest, Playwright, deployed to Cloudflare Workers via OpenNext (Node 22 needed for the CF build; local Node is 21.5). Data backend switch is `dataBackend()` in `src/lib/env.ts`; all persistence goes through `src/lib/store.ts` (local + supabase twins).

**Current state (2026-12-08).** `/demo/royal-temple` has strong cinematic art (night diya intro → temple approach → arched invitation → mandap → celebrations → lotus pond) but: dark gaps between scenes, plain cream web-form sections after the scenes, hydration error, 3.4 MB mobile, mobile header overlap. Only `royal-temple` has art; the other 7 template ids are colour themes on a generic layout. Full audit: `docs/KALASH_MISSING_FEATURES.md`. Competitor teardown: `docs/REFERENCE_TEARDOWN.md` (reference site: missingpieceinvites.com).

**Quality bar.** Every 390x844 frame should look like a designed invitation, not a web app. One idea per screen, big calm type, colour-block chapters, art-directed ornaments, slow floaty motion, no dead or dark frames. Beat the reference: first-load ≤ 1.2 MB on mobile, full journey ≤ 2.5 MB, zero hydration errors, WCAG AA contrast, `prefers-reduced-motion` respected, Hindi + English.

**Hard rules (all tracks).**
1. **No secrets.** Never print, log, hard-code or commit keys, tokens, UPI ids that are real, `.env*`, `.dev.vars`. Never commit `.env.local` or `.dev.vars` (both are git-ignored — keep it that way). Use `.env.example` names only.
2. **Legal / originality.** Competitor sites (missingpieceinvites.com etc.) are *pattern* references only: layout rhythm, pacing, motion and typography ideas. Never copy, trace, re-colour or embed their images, illustrations, text, fonts files or Framer code. All art is original or generated for Kalash; list needed art in `docs/cursor-prompts/ART_ASSET_LIST.md` and use a CSS/SVG fallback until it exists (code must render well with the fallback).
3. **Ownership.** Edit only files your track owns (listed in your prompt). If you need a change in a file you don't own, do NOT edit it — write the request to `docs/change-requests/<your-track>.md` and work around it (adapter in your own folder). Shared/frozen files are owned by the foundation track.
4. **Don't touch** payments (`src/lib/payments.ts`, `checkout.ts`, `src/app/api/payments/**`, `src/app/api/weddings/[id]/pay/**`) — a separate Cashfree prompt owns them. Don't change pricing or referral logic.
5. Work only in your git worktree/branch. Commit in small steps with clear messages (`feat(track-name): …`). Do not push, do not open PRs, do not force-push, do not rebase shared branches. Pushing/merging is done by the human via the master prompt.
6. Before finishing: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` must pass (build may need Node 22 for the Cloudflare step only — plain `next build` works on Node 21). Write `docs/track-reports/<track>.md` (what changed, how verified, open issues, screenshots paths).
7. Mobile-first: design and test 390x844 first, then 1440x900. Touch targets ≥ 44x44 px. Inputs ≥ 16 px font. Safe-area insets respected (`env(safe-area-inset-*)`).
8. Never leave debug UI, `console.log`, TODO-less placeholders, or the Next dev badge in screenshots (take screenshots from a production build: `npm run qa:prod`, port from `KALASH_PORT`).


## DESIGN LANGUAGE — "Royal Temple v2" (single source of truth; matches the Figma file)

Figma (reference only, optional): https://www.figma.com/design/aJUqvlJgOtSpaabaoHNabM — mobile frames M00–M05 are finished; screenshots of them are in `docs/design/royal-temple-v2/` and are the **pixel reference**. If your Cursor has the Figma MCP connected you may read the file too; do not depend on it and do not edit it. The Figma plan is out of MCP calls.

### Colour tokens (CSS variables, prefix `--kt-`, defined in `src/styles/kalash-tokens.css`)
```css
:root{
  /* brand */
  --kt-maroon-deep:#4A0E1E; --kt-maroon:#7A1F2B; --kt-crimson:#A32638;
  --kt-gold:#B8801A; --kt-gold-light:#F2C45A; --kt-marigold:#F29A1F; --kt-saffron:#E8731C;
  --kt-rose:#D9788A; --kt-teal:#0F6E7A; --kt-indigo:#140F3F; --kt-plum:#2A1A4E;
  /* surfaces */
  --kt-cream:#FFF6E5; --kt-parchment:#F6EEDB; --kt-peach:#F9DCC6; --kt-blush:#FBE3DC; --kt-dawn:#E9D5EA;
  /* text */
  --kt-ink:#2B1418; --kt-muted:#6B4A45; --kt-on-dark:#FFF2D6;
  --kt-gold-text:#8A5F0E; /* AA-safe gold for SMALL text on cream/parchment (5.25:1). --kt-gold is only for ornaments and text ≥ 24px or bold ≥ 19px */
  /* event accents (gradient pairs) */
  --kt-acc-haldi:linear-gradient(160deg,#FFD25E,#F29A1F);
  --kt-acc-mehendi:linear-gradient(160deg,#7FAE4F,#3F7A2E);
  --kt-acc-sangeet:linear-gradient(160deg,#D9788A,#A32638);
  --kt-acc-pheras:linear-gradient(160deg,#A32638,#7A1F2B);
  --kt-acc-reception:linear-gradient(160deg,#5B3F94,#2A1A4E);
  /* space (4-pt) */
  --kt-s1:4px; --kt-s2:8px; --kt-s3:12px; --kt-s4:16px; --kt-s5:24px; --kt-s6:32px; --kt-s7:48px; --kt-s8:64px;
  /* radius */
  --kt-r-sm:12px; --kt-r-md:20px; --kt-r-lg:28px; --kt-r-pill:999px; --kt-r-arch:195px; /* arch = border-radius: 195px 195px 0 0 on a 390-wide panel; use 50% of width in px for other widths */
  /* elevation */
  --kt-shadow-card:0 10px 30px rgba(74,14,30,.12),0 2px 6px rgba(74,14,30,.08);
  --kt-shadow-lift:0 18px 44px rgba(74,14,30,.20),0 4px 10px rgba(74,14,30,.10);
  --kt-hairline:1px solid rgba(184,128,26,.35);
  /* motion */
  --kt-ease-out:cubic-bezier(.22,1,.36,1); --kt-ease-inout:cubic-bezier(.65,0,.35,1); --kt-ease-back:cubic-bezier(.34,1.56,.64,1);
  --kt-dur-fast:.2s; --kt-dur-base:.45s; --kt-dur-slow:.9s; --kt-dur-float:5.2s;
  /* chrome offsets (components set these; never hard-code header heights) */
  --kt-chrome-top:0px; --kt-chrome-bottom:calc(16px + env(safe-area-inset-bottom));
}
```
Verified contrast (WCAG): ink on cream 16.1, muted on cream 7.3, maroon on cream 9.5, gold-text on cream 5.25, on-dark on maroon-deep 13.8, gold-light on maroon-deep 9.3, gold-light on indigo 11.0, **gold (#B8801A) on cream only 3.2 — large/ornament use only; saffron on cream 2.8 — never for text**. Text on gradient art must sit on a scrim (`linear-gradient` ≥ 55% opaque cream or maroon-deep) or use a text-shadow `0 1px 12px rgba(255,246,229,.8)` and be re-checked at 4.5:1 against the *sampled* background.

### Typography
Fonts (already in `layout.tsx` via `next/font`; foundation adds plain **Cinzel** as `--font-cinzel-label` because `--font-cinzel` is Cinzel *Decorative*): **Cormorant Garamond** (`--font-cormorant`, display, 500/600 + italic 400), **Cinzel** (small-caps labels, 500/600), **Jost** (`--font-jost`, body UI, 400/500/600), **Tiro Devanagari Hindi** (`--font-tiro`, Hindi + shlokas). Load only these four for royal-temple; other families only for the templates that use them (`preload:false`).
| Role | Family / weight | Mobile | Desktop 1440 | Colour |
|---|---|---|---|---|
| Hero names | Cormorant 600, tracking -0.01em, lh .95 | 60px | clamp(96px, 9vw, 140px) | maroon-deep |
| "weds" / italic accents | Cormorant 400 italic | 20px | 32px | gold-text |
| Section H2 | Cormorant 600, lh 1.05 | 38px (countdown 40px) | 64px | maroon-deep (on dark: on-dark) |
| Card title | Cormorant 600 | 34px | 40px | maroon-deep |
| Eyebrow / labels | Cinzel 500, uppercase, tracking .28em | 10–11px | 12px | gold-text (on dark: gold-light) |
| Hindi line | Tiro 400, lh 1.5 | 15–22px | 18–28px | crimson (on dark: gold-light) |
| Body | Jost 400, lh 1.55 | 15px | 17px | muted (strong: ink) |
| Buttons | Jost 600 | 14–15px | 15–16px | see components |
| Countdown numerals | Cormorant 600, old-style figures (`font-variant-numeric: oldstyle-nums`) | 40px | 72px | gold-light |
Max line length 34ch on mobile paragraphs, 60ch desktop. Never set body below 14px. Hindi never below 15px.

### Components (shared look)
- **Card:** cream `#FFF8EA`, radius 28, `--kt-shadow-card`, 1px hairline gold at 45% opacity, padding 20–24.
- **Primary pill:** height 44–52, radius 999, gradient `linear-gradient(180deg,#7A1F2B,#4A0E1E)`, text on-dark or gold-light, 1.5px gold-light border at 60% for hero-level CTAs.
- **Secondary pill:** transparent, 1.5px maroon border, maroon text.
- **Gold pill (countdown CTA):** `linear-gradient(180deg,#F2C45A,#E0A62E)`, text maroon-deep.
- **Arch:** a panel of width W uses `border-radius: calc(W/2) calc(W/2) R R` (full semicircle top, R = 0 or 20–28 bottom); frames add a 2px gold border + 6–8px cream mat. Implement as a CSS class with `--arch-w` or use `border-radius: 999px 999px R R` on a fixed-width box (999px clamps to a semicircle).
- **Scallop edge** (section boundary, no art needed): CSS radial-gradient row of semicircles radius 22px in the *previous* section's colour on top of the next section.
- **Ornament dividers:** thin gold hairline + 6px diamond (❖) or three-petal lotus; SVG, `currentColor`.
- **Focus ring:** `outline: 3px solid rgba(242,196,90,.9); outline-offset: 2px` on every interactive element.

### Motion language (GSAP 3.15 + ScrollTrigger; Lenis smooth scroll already present — keep `lenis` + `ScrollTrigger.update` wiring; do not add a second scroll library)
- Philosophy: slow, floaty, never bouncy UI. Rising things (lanterns, petals, diyas) drift; content *settles*.
- **Reveal (default):** `from {y:40, autoAlpha:0}` → `to {y:0, autoAlpha:1, duration:.9, ease:'power3.out'}`, `ScrollTrigger {start:'top 86%', once:true}`; stagger siblings `.12`. Mobile y=28, duration .7.
- **Float-settle (hero sprites):** `from {y:'+=120', rotate:±12, autoAlpha:0}` → `to {y:0, rotate:±4, autoAlpha:1, duration:5.2, ease:'elastic.out(1,.9)'}` (≈ spring duration 5.2s, bounce .2). Idle drift: `y:'+=10', rotate:'+=1.5', yoyo, repeat:-1, duration:4–6, ease:'sine.inOut'`, random phase.
- **Lantern/petal ambient layer:** ≤ 10 sprites on mobile (≤ 18 desktop), each `transform` only (no filter animation), rise `y: 110vh → -20vh` in 16–26 s linear-ish (`ease:'none'`) with sine x-drift ±24px, `will-change: transform`, pause when tab hidden or when scene is offscreen (ScrollTrigger `onToggle`), none when reduced-motion.
- **Pinned scene scrub:** `scrub: 0.6` (mobile 0.4), `pin: true`, `pinSpacing: true`, `anticipatePin: 1`, `invalidateOnRefresh: true`, `fastScrollEnd: true`; scene length `end: '+=140%'` mobile / `'+=180%'` desktop. **An outgoing scene never fades out; the incoming scene fades/wipes in over it.**
- **Arch/card entrance:** `scaleY .96→1, y 40→0, autoAlpha 0→1, .8s power3.out`; frame border draws via `clip-path: inset(100% 0 0 0) → inset(0)` .9s.
- **Counters/digits:** roll `yPercent 100 → 0` .35s `power2.out` on each tick; tiles stagger `scale .9→1` .6s `back.out(1.4)` .08 stagger.
- **Buttons:** hover (pointer: fine) lift `y -2`, shadow-lift, .2s; press `scale .98`. No bounce on touch.
- Durations: micro .2s, UI .45s, section .9s, hero float 5.2s. Never exceed 1.2s for anything the user waits on.
- Reduced motion: `gsap.matchMedia()` + `prefers-reduced-motion: reduce` → no pin, no parallax, no ambient layer; reveals become instant `autoAlpha` fades ≤ .2s; intro auto-skips to the CTA state.
- Cleanup: every effect inside `gsap.context()`; `ctx.revert()` on unmount; `ScrollTrigger.refresh()` after fonts + images load.

### Mobile-first rules
Sections are `min-height: 100svh` "pages" with one focal idea (exceptions: events, story, gallery). Single column, 16px side padding (24 inside cards). Fixed chrome is ONLY: glass top header (hero only, then collapses to monogram+RSVP when scrolled past hero), bottom pill + 46px round music button (right). Nothing else is fixed; nothing overlaps scene titles — scene titles sit at `top: max(96px, 14svh)`. Use `svh/dvh`, never `vh`, for full-height. Images: AVIF with WebP fallback via `next/image`, `sizes` set, `loading="lazy"` below the first two scenes, `priority` only for the first hero image. Mobile art variants (`-m-`) for every full-bleed scene.

### Performance budgets (hard acceptance)
First load ≤ **1.2 MB** transferred on 390x844 cold cache (HTML+CSS+JS+fonts+images before any scroll), full journey ≤ **2.5 MB**, requests ≤ 60 first load, LCP ≤ 2.5 s (Slow 4G emulation), CLS ≤ 0.05, no long task > 200 ms during scroll. JS: dynamic-import GSAP/ScrollTrigger/Lenis/tsparticles only on the invite route, never on marketing pages. Audio is never fetched before the user consents (preload="none").


## SECTION-BY-SECTION SPEC — royal-temple v2 (mobile 390x844 first, then desktop 1440x900)

Page order: **M00 loader → M01 hero → M02 blessing arch → M03 story → M04 events → M05 countdown → M06 gallery → M07 family → M08 dress code → M09 RSVP → M10 shagun/UPI → M11 venue map → M12 footer.** (The existing cinematic scenes — approach/invitation/mandap/celebrations/pond — are *the art backbone* of M01, M02, M04 header, M09 and M12; keep their art, rebuild the structure as below.)

**M00–M05 are designed and locked. Match the screenshots in `docs/design/royal-temple-v2/` EXACTLY** (layout, sizes, spacing, colours, copy, radii, type). Where this text and a screenshot disagree, the screenshot wins; where a number below is marked `≈` it was measured off the screenshot (±4px). **M06–M12 and all desktop layouts are specified only here** — build them in the same visual language, then self-review against M00–M05 for consistency (same card, pill, eyebrow, ornament and motion vocabulary).

Copy placeholders use demo data (Vihaan & Ananya, Sharma / Mehta families, Jaipur, 12–15 Feb 2027). Everything comes from `WeddingData` fields (see schema); never hard-code couple copy in components — demo copy lives in `src/lib/demo-data.ts`.

---
### M00 · Loader — "Tap to receive the blessing" (`docs/design/royal-temple-v2/M00-loader.png`)
- Full-screen overlay (`position:fixed; inset:0; z-index:100`, `100dvh`). Background: vertical gradient `#140F3F → #2A1A4E (≈45%, with violet haze) → #2A1810` (warm brown bottom) over the existing night art (`art/scene-intro-clean.jpg`, temple silhouette y≈310–660); sparse stars; crescent moon top-right (≈ x350 y120, 36px, gold-light soft glow).
- Top block (centered, y≈80–170): Hindi `{guestHi}, आपको सादर आमंत्रण` Tiro 22px/1.35 gold-light (default guest line "शर्मा परिवार जी,"); under it italic Cormorant 18px on-dark: "The {guest} family is warmly invited". Guest comes from `?to=` / guest token; fallback "Dear guest" / "प्रिय अतिथि".
- Kalash motif (art `motif-kalash.png`, ≈ 72px tall, y≈210–295) with radial gold glow (`radial-gradient(circle, rgba(242,196,90,.45), transparent 65%)`, 160px).
- Brass diya art (≈ 130px wide, y≈530–670) with animated flame (SVG/CSS flicker: scaleY .94↔1.06, skewX ±2°, 1.1s alternate, `ease-in-out`).
- Progress: 140x2px bar centered under the diya (y≈650), track `rgba(255,242,214,.25)`, fill gold-light; label `LIGHTING THE DIYA · 72%` Cinzel 10px tracking .24em gold at 70% (y≈670). Progress is REAL: driven by preloading the hero art (`Promise.all` of `img.decode()`), min 1.6 s, max 4 s.
- CTA appears at 100%: pill ≈ 310x52 (x40–350, y≈716–768), maroon gradient, 1.5px gold-light border, text Cinzel 600 13px tracking .2em uppercase on-dark "TAP TO RECEIVE THE BLESSING"; enter `autoAlpha 0→1, y 12→0, .45s`; before that it is absent (not disabled) to avoid layout shift.
- Tap: temple-bell sound (existing `temple-bell.mp3`, the tap is the audio-consent gesture → starts shehnai loop at volume .35 if the guest hasn't muted before), diya glow pulse (.5s), then the overlay exits with `clip-path: circle(0 at 50% 82%)` reversed → hero visible, 0.9s `power2.inOut`. A quiet "Skip" text button top-right (Jost 13px on-dark/80, 44px target). Session-memory: skip the loader on revisit in the same session (`sessionStorage`, read AFTER mount to avoid hydration mismatch — render the loader state `idle` on server and first client paint).
- Reduced motion: no flicker animation loop, no clip wipe (plain .2s fade), CTA visible immediately.
- a11y: `role="dialog" aria-modal="true" aria-label`, focus the CTA when it appears, trap focus, Esc = skip.

### M01 · Hero (`M01-M02-hero-blessing.png` top half; `overview-M00-M05.png` middle frame)
- Section `min-height: 100svh` (+ ~12svh of scroll before the blessing arch slides over). Art: dawn sky gradient (blush → peach → gold) with the pink temple + saffron flag on mist from the existing `approach` scene (mobile art `s1-sky-m`, `s1-temple-820w`, mist layers); temple sits bottom-center, 60% width.
- **Marigold garlands**: two vertical strands hanging from the top edge at x≈0–54 and x≈336–390 (each ≈ 54px wide x 60% of the screen height) with brass bells at ≈ y190 ; marigold/rose flowers. NEW ART (see `ART_ASSET_LIST.md` → `garland-left/right`); CSS fallback = two repeating-radial-gradient strands. Gentle idle sway `rotate ±1.2°`, transform-origin top, 5s sine.
- **Glass header** (≈ y12, inset 12px, height 48, radius pill): `background: rgba(255,246,229,.78); backdrop-filter: blur(14px) saturate(1.2); border: 1px solid rgba(184,128,26,.35)`. Left: monogram "V ❖ A" Cinzel 600 14px maroon with a 6px crimson diamond; right: RSVP pill ≈ 64x28 maroon gradient, Cinzel 600 11px tracking .18em gold-light, scrolls to `#rsvp`. After the hero scrolls out the header reduces to a 40px-tall floating pill (same content) — `top: calc(8px + env(safe-area-inset-top))`.
- Text stack (centered, starting y≈105): `॥ श्री गणेशाय नमः ॥` Tiro 13px crimson; `TOGETHER WITH OUR FAMILIES` Cinzel 10px tracking .28em maroon; **Vihaan** / *weds* / **Ananya** (Cormorant 600 60px maroon-deep; "weds" italic 20px gold-text; line gap tight, lh .95); date line `Sunday, 14 February 2027 · Jaipur` Cormorant italic 17px maroon-deep. Text sits on the sky area, so use a soft scrim: `radial-gradient(60% 40% at 50% 28%, rgba(255,246,229,.55), transparent)`.
- **Floating bottom pill** (fixed, `bottom: var(--kt-chrome-bottom)`, left 13, right 74, height 46): maroon gradient, 1px gold-light/60 border, label "Use this invite" Jost 600 15px on-dark, gold-light price chip "₹999" (Jost 700 14px maroon-deep, radius pill, h 30) at the right inside the pill. **Demo route only**: tap → `/login?template=royal-temple`. On a live couple invite the same slot shows "RSVP" (scrolls to #rsvp) or is hidden when RSVP is off. **Music button** (fixed, right 14, same bottom, 46px circle, maroon-deep fill, 1px gold-light/70 border, waveform icon gold-light; when playing the 3 bars animate `scaleY` .4↔1, .9s offset). Both z-index 60, never overlapping content (pages add `padding-bottom: 88px`).
- Motion: on loader exit, garlands float-settle from `y:-40`, names reveal line by line (`y 24→0, autoAlpha`, .12 stagger, .9s), flag waves (existing), 8 petals/marigold flakes ambient. Scroll: temple dollies (scale 1→1.12, y 0→-4%) with `scrub:.6` for 80vh, then blessing arch slides up over it.

### M02 · Ganesh blessing arch card (`M01-M02-hero-blessing.png` bottom half)
- Background: `art/blessing-arch-bg.jpg` — golden jharokha arch with pink/orange peonies at both top corners, carved pillars at the sides, sunlit glow behind. Section `min-height: 100svh`.
- Ivory arch card ≈ 342px wide (centered), `border-radius: 171px 171px 28px 28px`, background `linear-gradient(180deg,#FFFBF1,#FFF3DC)`, 1px gold-light/50 border, `--kt-shadow-lift`, padding ≈ 32 24 28. Top-down: gold-foil Om/Ganesh mark in a 56px ring (existing `GaneshStroke` + `FoilText`; "art slot — replace Om with Ganesh line art"), shloka (2 lines) `वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। / निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥` Tiro 15px/1.6 crimson, italic translation `"O Lord of the curved trunk, bright as a million suns — remove all obstacles from our work, always."` Cormorant 15px muted; `WITH THE BLESSINGS OF` Cinzel 10px .28em gold-text; grandparents `Smt. Meera & Shri Rajesh Sharma` / `Smt. Kavita & Shri Anil Mehta` Cormorant 600 20px/1.25 ink; `request the pleasure of your presence at the wedding of their children` Cormorant italic 15px muted; couple `Vihaan ❖ Ananya` Cormorant 600 34px maroon with crimson diamond.
- Motion: card `y 80→0, autoAlpha` .9s as it enters (`start:'top 85%'`); shloka reveals word-by-word (`autoAlpha`, stagger .04, total ≤ 1.2s); foil mark does a single sheen sweep (existing foil keyframe, 1.4s).

### M03 · Story (`M03-story.png`, header detail `M03-story-header.png`)
- Background `linear-gradient(180deg,#D9B08C 0%, #FBE3DC 18%, #FFF6E5 45%)` (tan sunrise fading to cream). Header (center): `हमारी कहानी` Tiro 14px gold-text; `OUR STORY` Cinzel 11px tracking .3em maroon; H2 `How two families became one` 38px/1.05 maroon-deep, max-width 300px.
- **Arched photo frame** ≈ 300x400 (3:4), `border-radius: 150px 150px 20px 20px`, 2px gold border + 8px cream mat, shadow-card. Photo = `heroPhotoUrl` (demo: royal-temple couple plate `s2-couple-700w`); floral corner motif (`motif-floral-corner.png`, ≈ 90px) overlaps top-left, mirrored top-right. Caption pill overlay bottom-center only on the demo/empty state (`PHOTO SLOT · COUPLE PORTRAIT 3:4`) — hide in production.
- **3-step timeline**: vertical line 2px `rgba(184,128,26,.55)` at x=24, nodes 16px circles (gold-light fill, 3px maroon ring); each step: year Cormorant italic 18px gold-text, title Cormorant 600 24px/1.15 maroon-deep, body Jost 15px muted (max 3 lines), gap 32. Data: `story.milestones[{year,title,body,photo?}]` (min 1, max 6; fall back to splitting `loveStory`). Ornament (three-petal lotus, gold) closes the section.
- Motion: frame `clip-path` draw .9s; line `scaleY 0→1` scrubbed over the list (`scrub:.5`, origin top); each node `scale .6→1` `back.out(2)` .5s when reached; items reveal-up 24px.

### M04 · Events — "Four days of joy & ritual" (`M04-events.png`, detail `M04-events-featured-detail.png`)
- Header band ≈ 360px: sunrise art (dome silhouette + god-rays, existing celebrations/mandap sky) fading into peach: `THE CELEBRATIONS` Cinzel 10px .3em maroon, H2 `Four days of joy & ritual` 38px maroon-deep, italic `12 – 15 February 2027 · Jaipur` Cormorant 15px. Below it: background gradient `peach #F9DCC6 → blush #FBE3DC`.
- Event cards stacked, margin 0 16, gap 16, card: `#FFF8EA`, radius 28, hairline, shadow-card, padding 20. Layout inside: **date chip** ≈ 72x88, radius 20, per-event gradient (`--kt-acc-*`), weekday `FRI` Cinzel 10px tracking .2em, day `12` Cormorant 600 34px old-style, month `FEB` Cinzel 10px (text maroon-deep on Haldi yellow, on-dark on the others). Right column: `DAY 1 · MORNING` Cinzel 9.5px tracking .22em gold-text; **title** Cormorant 600 34px maroon-deep; Hindi subtitle Tiro 15px crimson (हल्दी / मेहंदी / संगीत / विवाह · सात फेरे / स्वागत समारोह); time row (clock icon 18px gold-text + `11:00 AM onwards` Jost 500 15px ink); full-width venue row (pin icon maroon + Jost 14px muted `Marigold Courtyard, Amer Heritage Haveli`); hairline `rgba(184,128,26,.25)`; button row (gap 10): **See the route ↗** secondary pill (flex 1, h 44) → event `mapLink` (fallback wedding `mapLink`; hidden if none) and **Add to calendar** primary pill with calendar-plus icon (opens existing add-to-calendar menu: Google / Outlook / Apple .ics).
- **Featured card (Saat Phere / the main ceremony)**: has a 120px art band on top (mandap + marigolds art, `scene-mandap-clean.jpg` crop, clipped by the card's 28px radius) with badge `★ MAIN CEREMONY` (maroon pill, gold-light Cinzel 9px) at top-left; chip gradient `--kt-acc-pheras`. Mark via `event.featured` (schema) or the event whose name matches /phere|vivah|wedding|nikah|anand/i.
- Accents map: haldi→`--kt-acc-haldi`, mehendi/mehndi→mehendi, sangeet→sangeet, phere/wedding→pheras, reception/cocktail→reception; unknown names cycle the five.
- Motion: cards reveal `y 40→0, autoAlpha, .7s`, `start:'top 88%'`, once; chip does a 1-time `rotate -6→0` .6s; featured art band parallax `yPercent -8→8` scrub; hover (pointer fine) lift `y -4` + shadow-lift.
- a11y: each card is an `<article aria-labelledby>`; date announced as full date via `<time datetime>`.

### M05 · Countdown (`M05-countdown.png`)
- Top edge: **scalloped** boundary (blush `#FBE3DC` semicircles r≈22 over the maroon, height 24). Background `linear-gradient(180deg,#4A0E1E,#7A1F2B)`, padding 48 16 56.
- `THE AUSPICIOUS MUHURAT` Cinzel 10px tracking .3em gold-light; H2 `Counting down to the Saat Phere` 40px/1.05 on-dark (max 300px).
- **Arch tiles** ×4 (DAYS / HOURS / MINUTES / SECONDS): each ≈ 74x108, `border-radius: 37px 37px 16px 16px`, fill `rgba(255,242,214,.08)`, 1px gold-light/55 border, number Cormorant 600 40px gold-light old-style, label Cinzel 9px tracking .2em on-dark/80; grid 4 cols, gap 10, centered.
- Date line `Sunday, 14 February 2027 · 7:30 PM IST` Cormorant italic 20px gold-light; **gold pill** ≈ 252x48 `Save the date · Add to calendar` (Jost 600 15px maroon-deep) → add-to-calendar menu; Kalash motif 56px below.
- Behaviour: SSR renders `--:--` free of `Date.now()` (hydration-safe; compute after mount); digits roll on tick; after the event starts show "Today is the day 🙏 / आज शुभ दिन है", after it ends "Thank you for being part of it" + gallery link. Respect `aria-live="off"` for ticking, announce once a minute via a visually-hidden `aria-live="polite"` region.

---
### M06 · Gallery — "Little moments, big memories" (new)
- Order: after the countdown. Background `linear-gradient(180deg,#FFF6E5,#F6EEDB)`, padding 64 0 48. Header (center, px 16): `झलकियाँ` Tiro 14 gold-text, `THE GALLERY` Cinzel 11 .3em maroon, H2 `Little moments, big memories` 38px maroon-deep.
- **Mobile: arched carousel** — horizontal scroll-snap (`scroll-snap-type:x mandatory; scroll-padding-inline:65px`), each slide 260x360, `border-radius:130px 130px 20px 20px`, 2px gold border + 6px cream mat, shadow-card, gap 14, first/last padding 65px so the centred card has ≈ 40px peeks. Caption below the active card: Cormorant italic 15px muted (max 2 lines). Counter `03 / 08` Cinzel 11px + pill dots (6px, active 18px wide gold). Tap → lightbox (`yet-another-react-lightbox`, swipe, captions, `aria-label`s, focus restore). `data.gallery` 0 items → section hidden; ≥ 9 → show first 8 + `View all photos` secondary pill that opens the lightbox grid.
- **Desktop 1440:** 3-column staggered masonry inside the 1200 container (gap 24): alternate arch (`border-radius:200px 200px 20px 20px`, 3:4) and rounded-rect (20px, 4:3) tiles, columns offset by 0/48/24px; hover: scale 1.03 + shadow-lift, gold hairline brightens; click → lightbox.
- Motion: slides tilt `rotate ±2°` at rest and straighten (`rotate→0`) when centred (ScrollTrigger horizontal `containerAnimation` or IntersectionObserver ≥ .6 → class toggle; 0.5s `--kt-ease-out`); desktop tiles reveal `y 40→0` stagger .1. Images: `next/image`, AVIF, `sizes="(max-width:768px) 260px, 380px"`, lazy, dominant-colour placeholder (data URI generated at upload), fixed aspect to prevent CLS. Guest photo wall (existing `GuestPhotoWall`) lives as a second tab "Guest moments" (only if enabled).

### M07 · Family — "The hearts behind this day" (new)
- Background `linear-gradient(180deg,#F6EEDB,#FBE3DC)`. Header: `परिवार` / `OUR FAMILIES` / H2 `The hearts behind this day` + one-line italic `With love, from both sides of the aisle`.
- Two stacked cards (mobile), 342px, `--kt-r-lg`, cream, shadow-card, 3px top bar `linear-gradient(90deg,#7A1F2B,#B8801A)`, padding 24, centered text: optional portrait 96px arch (`border-radius:48px 48px 12px 12px`, gold ring) → label `SON OF` / `DAUGHTER OF` Cinzel 10px .28em gold-text → parents `Smt. Meera & Shri Rajesh Sharma` Cormorant 600 24px maroon-deep → grandparents line Cormorant italic 16px muted `Grandson of the late Shri …` → hairline + `WITH LOVE FROM` Cinzel 9.5px → relatives as chips (Jost 13px, h 32, radius pill, cream-on-parchment with 1px gold/35 border, max 8, `+N more` chip expands) → optional note (Jost 14px muted, ≤ 140 chars). Between cards a ❖ ornament (24px, gold).
- **Desktop:** 2 columns (each 576px) with the Kalash motif centred on the seam between them (72px) and connecting gold hairline; groom left, bride right.
- Data (schema, foundation): `family.groom|bride = { parents, grandparents?, siblings?: string[], relatives?: string[], note?, photoUrl? }`. Empty side hides its card; both empty hides section (still use `brideParents/groomParents` fallback in the blessing arch).
- Motion: cards enter from sides `x ∓32 → 0, autoAlpha`, .8s; chips stagger .03; portrait ring draws.

### M08 · Dress code — "Dress to celebrate" (new)
- Background `#F6EEDB` with PaperGrain at 6% opacity. Header: `पहनावा` / `WHAT TO WEAR` / H2 `Dress to celebrate`; body one line Jost 15 muted `A little guidance, so we all look like one big family portrait.`
- Per-event rows (only events that have `dressCode` or `dressPalette`): cards 342px, radius 20, cream, shadow-card, **left accent bar 6px** in the event's gradient; content: event name Cormorant 600 24px maroon-deep + date Cinzel 10px gold-text; dress text Jost 15px ink (`Festive Indian — pastels welcome`); **swatches**: 3–5 circles 28px with 1.5px gold border & inner shadow, label-free (each has `aria-label` colour name + `title`), then an `Avoid:` line Jost 13px muted (`white, black`). Optional original line icons (saree / kurta / sherwani) 40px in `currentColor` gold-text at card top-right. Data: `event.dressCode` (text) + `event.dressPalette?: {name,hex}[]` + `event.dressAvoid?: string`.
- Desktop: 3-column grid, equal height, swatches bigger (32px).
- Motion: swatches pop `scale 0→1` `back.out(2)` .4s stagger .06 when the card enters; card reveal default.

### M09 · RSVP — "Will you bless us with your presence?" (new; replaces the plain `RsvpForm` look; logic stays in `src/components/wedding/RsvpForm.tsx`/`useRsvp`)
- Top art band 260px: pond/lotus art with the elephant (`scene-pond-clean.jpg` mobile crop) with gradient fade `transparent → #FFF6E5` at the bottom; over it eyebrow `KINDLY RSVP` Cinzel 11px maroon + H2 `Will you bless us with your presence?` 36px maroon-deep + deadline pill `Please reply by 20 January 2027` (Cinzel 10px gold-text on cream pill) — pill omitted if no `rsvpDeadline`.
- **Form card** (342px, radius 28, cream, shadow-lift, padding 24, overlaps the art by −48px, id `rsvp`):
  1. `Your name` field (pre-filled from guest link, editable) + `Phone (optional, for updates)`; inputs h 52, radius 14, border 1px gold/45, bg `#FFFDF6`, font 16px, label Cinzel 10px above, focus ring 3px gold-light/60, error text crimson 13px with icon, `aria-describedby`.
  2. Attendance: 2-option segmented control (h 52 each, pill container): `Joyfully accepts` (selected = maroon gradient, on-dark) / `Regretfully declines` (outline).
  3. If accepting: **per-function list** — each event as a row (name + date, toggle chip on/off, default on); when on, reveals inline: guests stepper (− 1 +, 44px buttons, 1–`maxGuests` from the personal link else 10) and meal pills `Veg · Non-veg · Jain` (h 40, radius pill, selected = gold-light fill + maroon text).
  4. `A blessing or note for the couple` textarea (96px, ≤ 500 chars, counter).
  5. Primary full-width `Send my RSVP` (h 52). Secondary outline `Reply on WhatsApp instead` (opens `wa.me` with prefilled summary; WhatsApp glyph only, not a green button).
  6. Success (replaces the card content, same height ± 80px): kalash motif + `Thank you, {name} 🙏`, summary list, `Add to calendar` primary, `Edit my reply` text link (token in localStorage + signed link in email/WhatsApp), petals burst 1.2s (`CelebrateParticles`, ≤ 24 particles, off for reduced-motion). Closed state (past deadline): card shows `RSVPs are closed — please contact {coupleName} on WhatsApp`.
- Validation (zod, shared client+server), honeypot field, rate limit (existing), double-submit guard, optimistic UI with rollback, `aria-live="polite"` status.
- **Desktop 1440:** 12-col grid inside 1200: left 5 cols = sticky (top 96px) arched pond art 480x640 (`border-radius:240px 240px 24px 24px`, gold frame, floral corners, italic quote under it); right 7 cols = form card 640px, functions in a 2-column grid of cards (each card: name, date, toggle, stepper, meal pills), submit row right-aligned (primary 240px + WhatsApp secondary).
- Motion: card reveal; segmented control thumb slides (.25s `--kt-ease-out`); function rows expand `height auto` with GSAP `Flip` or CSS grid-rows `0fr→1fr` .35s; success petals; focus management moves to the success heading.

### M10 · Shagun / UPI — "Your blessings are the real gift" (new; logic in `ShagunSection.tsx`)
- Background night: `linear-gradient(180deg,#140F3F,#2A1A4E 60%,#4A0E1E)` with 12 slow-twinkling stars (CSS, opacity .3↔1, 3–6s) and a soft diya glow at the bottom; text on-dark. Header: `आशीर्वाद` Tiro 14 gold-light, `WITH LOVE & BLESSINGS` Cinzel 11 .3em gold-light, H2 `Your blessings are the real gift` 36px on-dark, body Jost 15px on-dark/85 (`wedding.shagunNote`, default "If you wish to send shagun, UPI makes it simple.").
- Panel (342px, cream, `border-radius:171px 171px 28px 28px`, padding 40 24 28, shadow-lift): **amount chips** (₹501 · ₹1,100 · ₹2,100 · ₹5,100 · Other; pill h 40, selected gold-light) → **QR** 168x168 white tile radius 12 + 2px gold border (generated by existing `/api/shagun-qr` with `am=`; SVG, cached) → payee name Cormorant 600 22px, UPI id Jost 600 15px with `Copy` icon button (turns into ✓ + visually-hidden "UPI id copied") → **mobile: primary `Pay with any UPI app` button FIRST** (deep link `upi://pay?pa=…&pn=…&am=…&cu=INR&tn=Shagun`, h 52), QR second; desktop: QR first. Fine print Jost 12px muted: `Optional. Kalash does not process or hold this payment.` (UPI id is the couple's; never log it.)
- **Blessings wall** under the panel: latest 3 approved blessings as small cards (name Cormorant 600 18, message Jost 14 muted, optional `sent shagun` badge), form `Leave a blessing` (name + message ≤ 500, optional amount note). Moderation exists (hide).
- Desktop: 2 columns — left copy + blessings, right panel.
- Motion: stars twinkle; panel reveal; QR fades in after chip change (.3s); copy button check morph .25s.

### M11 · Venue & map — "Find your way to the celebration" (new)
- Background `#FFF6E5`. Header: `स्थल` / `HOW TO REACH US` / H2 `Find your way to the celebration`.
- Venue tabs (horizontal chips, scrollable; one per distinct venue; ≤ 4): selected = maroon gradient. Panel per venue: **map card** 342x220 radius 20, 2px gold border — static styled placeholder (SVG street-pattern + animated pin) with `Tap to load interactive map`; on tap/keyboard Enter lazily mount the `mapEmbedUrl` iframe (`loading="lazy"`, `title`, no third-party load before tap = privacy + weight). Under it: venue name Cormorant 600 24px, address Jost 15px muted with `Copy address` icon button; buttons row: primary `Open in Google Maps`, secondary `Apple Maps`, `Waze`, text link `Share location on WhatsApp`. **Travel notes** list (`data.travel[{icon:'airport'|'train'|'car'|'hotel'|'parking', title, text}]`), each 1 line with 24px original line icon.
- Desktop: 2 columns — left details + tabs, right map 640x420 radius 24.
- Motion: tab underline slide; map card reveal; pin bounce once (`y -10→0`, `back.out(3)`, .6s).

### M12 · Footer — "With love and gratitude" (new)
- Background: night temple art (`scene-intro-clean.jpg` mobile crop 320px tall) with top fade from cream→indigo over 120px; Kalash motif 48px; large monogram `V ❖ A` Cormorant 600 64px gold-light; hashtag `#VihaanWedsAnanya` Cinzel 12px tracking .22em on-dark; `धन्यवाद` Tiro 22px gold-light; `With love and gratitude, the Sharma & Mehta families` Cormorant italic 20px on-dark; actions row: `Share this invite` (Web Share API → fallback WhatsApp/copy link) primary pill, `Back to top` 44px circle; language toggle `EN | हिं` (Cinzel 12px, `aria-pressed`); tiny `Made with Kalash ♥` link Jost 12px on-dark/70 (→ `/?ref=<code>`), padding-bottom 96px for the fixed pill. 6 floating diya sprites rise slowly (ambient layer, paused offscreen).
- Desktop: centered 720px column; art becomes full-bleed 1440x420 strip.

---
### Desktop 1440x900 layouts (hero, events, RSVP specified fully; others per section notes above)
Global: content container `max-width:1200px; margin-inline:auto; padding-inline:80px` ≥ 1280px (padding 48 at 768–1279). 12-col grid, 24px gutters. Sections `min-height:100vh` except events/gallery. Cursor `pointer: fine` hover states only.
- **Hero (M01 desktop):** full-bleed art 1440x900 (`approach` 2560w variant) — dawn sky, temple centered 640px wide bottom, garlands left/right 120px wide x 70% height with bells. Glass header centered pill: top 20, width 720, height 56, radius pill, same glass style: monogram left, nav links center (`Story · Events · Gallery · RSVP`, Cinzel 12px tracking .2em maroon, active underline gold), RSVP pill right (96x36). Names block centered at ≈ 38% height: `Vihaan` / *weds* (32px) / `Ananya` at clamp(96px, 9vw, 140px) maroon-deep, lh .92; date line Cormorant italic 24px; scroll cue (chevron + `Scroll` Cinzel 11px) bottom center at 96px. Fixed bottom-center demo pill 360x56 (`Use this invite ₹999`) and music button 56px bottom-right 32px. Parallax: temple `yPercent 0→-8`, garlands sway ±1°, sky `scale 1→1.08`, scrub .6.
- **Events (M04 desktop):** header band 480px tall (art + gradient into peach) with H2 64px; below, a 6-column grid inside the container: row 1 = Haldi / Mehendi / Sangeet (each spans 2 cols = 384px wide), row 2 = **featured Saat Phere spans 4 cols (792px, horizontal card: art band left 55% full height, details right)** + Reception spans 2 cols (384px). Card internals identical to mobile (chip 72x88, title 40px, buttons row), gap 24. Hover lift `y -6`, shadow-lift, chip `rotate -3°` .35s. Reveal stagger .12 left→right, row by row.
- **RSVP (M09 desktop):** as specified in M09 (5-col sticky arched art 480x640 + 7-col form card 640px; function cards 2-col).
- Gallery / family / dress code / shagun / venue / footer desktop layouts: see each section.
- Breakpoints: 390 (base), 768 (tablet: containers 680px, events grid 2-col, RSVP stacked), 1280 (desktop grid). Test 360x740 and 1920x1080 for no-break.

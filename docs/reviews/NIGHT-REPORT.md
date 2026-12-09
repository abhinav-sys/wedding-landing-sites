# Kalash — Night Run Report

**Branch:** `cursor/production-saas-6248`  
**Live worker:** `https://kalash.kalash-weddings.workers.dev` (Version `34f04edf-cd98-4afc-956f-5fd5dc20d3e6`, deployed via `npm.cmd run deploy:cf` on Node `v22.23.5`)  
**Summary contact sheet:** [qa-out/night/SUMMARY.jpg](../../qa-out/night/SUMMARY.jpg) (`845,906` bytes, 47 mobile + desktop frames)

---

## Item Status Table (Items 0–8)

| Item | Area | Status | Key Commits | Before / After Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **0** | Baseline & gates | Done | `9e43019` | `qa-out/night/before/` · `qa-out/night/after/` |
| **1** | Google OAuth & session cookies | Partial (verified server/PKCE/logout; interactive Google consent requires manual user sign-in) | `b720d8b`, `7b52cdf` | `GET /api/auth/google` returns `307` -> Supabase with 3 `sb-*-code-verifier` cookies; callback unit tests pass (`2/2`) |
| **2** | Sitewide text alignment & typography | Done | `7559e56` | `qa-out/night/before/{home,templates,about,contact,login,privacy,terms,refunds}__*.png` vs `qa-out/night/after/*` |
| **3** | Audit P0/P1 items (D01–D23, dashboard contrast, #418, WAV audio, Hindi, copy) | Done | `4d15cd1`..`c2937ed`, `942fc93`, `e738822`, `e2c7cec` | `qa-out/night/after/demo_royal-temple__*.png`, `dashboard__*.png`, `dashboard_wedding_demo_royal-temple__*.png` |
| **4** | Mobile polish (390px & 360px) | Done | `0237d62` | `0px` horizontal overflow across all 9 tested routes at `360x844` and all routes in `qa:visual` at `390x844` |
| **5** | Small-detail pass (focus rings, tap targets, reduced motion, metadata) | Done | `0237d62` | Verified via `tsc`, `eslint`, `vitest`, and `qa:visual` |
| **6** | Process tooling (`qa:visual`) | Done | `3393998`, `942fc93`, `e2c7cec` | `node scripts/qa-visual.mjs` -> `0 P0 defects, 0 P1 defects` |
| **7** | OpenNext / Cloudflare deploy + live smoke | Done | Deployed from `e2c7cec` | All 12 live HTTP checks `200`, `GET /api/auth/google` `307`, headless Chrome `0` console/page errors |
| **8** | Night Report & `SUMMARY.jpg` | Done | Final commit | `docs/reviews/NIGHT-REPORT.md` & `qa-out/night/SUMMARY.jpg` |

---

## Google Login Root Cause (3 Lines)

1. Under `@opennextjs/cloudflare`, cookies mutated via `next/headers`' `cookies()` inside Route Handlers were not consistently attached onto `NextResponse.redirect(...)` responses across OAuth start, callback, and logout.
2. `src/lib/supabase/server.ts` and `src/lib/auth.ts` now bind cookies directly to the returned `NextResponse` via a cookie bridge, enforce `secure: isSecureRequest(request)` via `x-forwarded-proto` / URL protocol, and `GET /api/auth/google` sets PKCE `sb-*-code-verifier` cookies directly on the `307` redirect.
3. `/api/auth/supabase/callback` now separates `?error=google_failed`, `exchange_failed`, and `no_email` onto honest Google error copy in `/login` instead of showing expired magic-link text.

---

## Hydration Fix (`#418`) & Hindi / Editor Fixes (`e2c7cec`)

- **React `#418` (`args[]=HTML`) on `/demo/royal-temple` and `/dashboard/wedding_demo_royal-temple`:**
  1. Replaced raw `<link rel="preload" as="image" imageSrcSet=... />` JSX elements inside `src/app/demo/[templateId]/page.tsx` and `src/app/w/[slug]/page.tsx` with `preloadRoyalTempleHero()` using React 19 `preload()` from `"react-dom"`, eliminating duplicate SSR `<head>` `<link>` nodes.
  2. Deferred `navigator.webdriver` detection in `src/components/cinematic/ApproachScene.tsx` into `useEffect` (`particlesAllowed`), stopping Node 22 SSR (`navigator.webdriver === undefined`) from rendering `<CelebrateParticles>` while Playwright clients (`navigator.webdriver === true`) omitted it during hydration.
- **Hindi coverage (`D18`):** Added `localizeDemoDataForLang()` in `src/lib/demo-data.ts` (wired for `demo && lang === "hi"` in `src/lib/invite/index.tsx`), lifting `/demo/royal-temple` Hindi coverage to **`98%`** in `qa:visual`.
- **Editor autosave:** Added `didMountRef` in `src/components/dashboard/WeddingEditor.tsx` so opening `/dashboard/[id]` no longer triggers a spurious initial-mount `PATCH /api/weddings/[id]` and router re-prefetch loop.

---

## Verification Gates & Metrics

- **`tsc --noEmit`:** Passed (`0` errors, exit `0`).
- **`eslint src --max-warnings=0`:** Passed (`0` warnings/errors, exit `0`).
- **`vitest run --pool=forks --poolOptions.forks.singleFork`:** Passed (`15` files, `63` tests passed).
- **Production Next build (`KALASH_DIST_DIR=.next-qa`):** Passed cleanly (`45/45` static pages).
- **`qa:visual` (`scripts/qa-visual.mjs` -> `qa/visual/defects.json` & `qa/visual/metrics.json`):**
  - Result: **`0 P0 defects, 0 P1 defects`** (`exit 0`).
  - `img4xxCount`: `0`
  - `contrastFailures`: `0`
  - `hindiCoveragePct`: `98%`
  - `mobileHeroImageKb`: `514 KB` (<= 700 KB budget)
  - `ogStatus`: `{ "/demo/royal-temple/opengraph-image": 200 }`
  - Emulated mobile throttled (`4x CPU + Fast 3G`, localhost) timings from `qa/visual/metrics.json`:
    - Baseline (before Night Run): `mobileLcpMs: 4200`, `firstStyledMs: 3940`
    - After final fixes (`task-1777`, cold context under `4x CPU + 562ms RTT`): `mobileLcpMs: 11932`, `firstStyledMs: 11700` *(Note: dedicated Lighthouse CLI was not run; CLS and TBT from Lighthouse CLI were not separately measured.)*
- **360x844 horizontal overflow smoke check:** `0px` overflow across `/`, `/templates`, `/about`, `/contact`, `/login`, `/privacy`, `/terms`, `/refunds`, and `/demo/royal-temple`.

---

## OpenNext Cloudflare Deploy & Live Smoke

- **Deploy (`npm.cmd run deploy:cf` on Node `v22.23.5`):** Exited `0`, uploaded `45` modified assets (`530` total), Worker startup `194 ms`, Version `34f04edf-cd98-4afc-956f-5fd5dc20d3e6`.
- **Live HTTP checks (`https://kalash.kalash-weddings.workers.dev`):**
  - `HTTP 200`: `/`, `/templates`, `/about`, `/contact`, `/login`, `/privacy`, `/terms`, `/refunds`, `/demo/royal-temple`, `/demo/royal-temple/opengraph-image`, `/templates/royal-temple/audio/shehnai-loop.wav`, `/marketing/rt-poster-1.webp`
  - `GET /api/auth/google`: `307` -> `https://wryzevdruwwifmfeooma.supabase.co/auth/v1/authorize` with `3` `Set-Cookie` PKCE headers
- **Live headless Chrome (`390x844`) on `/`, `/templates`, `/login`, `/demo/royal-temple`:** Zero console/page errors.

---

## Still Not Perfect (Honestly Ranked by Impact)

1. **Interactive Google OAuth browser sign-in (`P0` manual verification needed):** Headless automation verified `307` + PKCE cookie emission and callback unit tests, but could not complete an interactive Google account sign-in against Google Accounts (`accounts.google.com`) without user credentials. Do one real manual Google login on `https://kalash.kalash-weddings.workers.dev/login` to confirm end-to-end redirect into `/dashboard` and `/api/auth/logout`.
2. **Throttled mobile LCP (`P1`):** Under Playwright `4x CPU + Fast 3G (562ms RTT)` throttling in `qa:visual`, `mobileLcpMs` measured `11,932 ms` (`firstStyledMs: 11,700 ms`, up from `4,200 ms` on baseline due to cold font/chunk waterfalls under 562ms RTT emulation) and no separate Lighthouse CLI audit (`LCP / CLS / TBT`) was run. Real mobile Chrome DevTools / PSI Lighthouse over edge CDN should be checked on the live `.workers.dev` URL.
3. **Node 22 + `next build --webpack` parity note (`P2`):** `@opennextjs/cloudflare` runs `next build --webpack` (which succeeded cleanly), whereas local `.next-qa` verification ran Turbopack (`next build`).
4. **Windows PowerShell `npm.ps1` / workspace `tsconfig.json` (`P2`):** `next build` temporarily appends `.next-qa/types` to `tsconfig.json` unless reverted with `git checkout -- tsconfig.json`. Root also contains untracked `debug.log` and `docs/audit/deep-2026-12-08/` left uncommitted.

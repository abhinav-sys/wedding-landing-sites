# Kalash — Antigravity polish run (UI/UX first, no questions)

Repo: `abhinav-sys/wedding-landing-sites`, branch `cursor/production-saas-6248`.  
Live: https://kalash.kalash-weddings.workers.dev  
Stack: Next.js 16 + Supabase + Cloudflare Workers (`@opennextjs/cloudflare`).  
Only live/listed template: **royal-temple**. Draft templates stay 404 on live.

Resume polish **from Item 5** (Items 1–4 already landed). Work the phases below **in order**. Do not ask questions; decide, write the decision in the report, keep going. If one item takes more than 45 minutes, note it and move on.

Read and follow the skills in `.agent/skills/` (frontend-design, web-design-guidelines, react-best-practices) for every UI change.

## Hard rules

- Never commit `.env.local` / `.dev.vars`. Never print secrets.
- Personal accounts only (`abhinav-sys` GitHub, Cloudflare account `263f65d7963ac5880d2ae8dd8c273b1d`). Never inchbrick / techkhaata.
- No paid plans, no domain purchase, no Razorpay / Cashfree / Resend work. **Manual UPI stays.** No new templates.
- One commit per item (`fix(<area>): …`), push after every 3–4 commits.
- Every visual item needs **BEFORE and AFTER** screenshots at **390×844** and **1440×900** in `qa-out/next/<item-number>-<slug>/`. "Gates pass" is not proof — screenshots are. For the invite use the real path: envelope → open → scroll to the exact spot.
- QA and deploy must use the **same** build (OpenNext / Cloudflare). Prefer `npm run build` (`next build --webpack`) then the OpenNext path for deploy; do not claim green on a Turbopack-only local pass.
- Do **not** loosen thresholds in `qa:empty`, `qa:align`, `qa:transitions`, `qa:type`, `qa:size`, `qa:visual-regress`, `qa:a11y`, or Lighthouse CI. Fix the site, not the gate.
- Every polish item must pass CI (`.github/workflows/quality.yml`) before it counts as done.

## UX rules (apply on every screen you touch)

- One alignment per section (no mixed centre + left in the same block).
- Interactive hit areas ≥ **44×44px** (visual size can stay smaller).
- Labels / eyebrows ≥ **13px**; invite body readable at 1440.
- `text-wrap: balance` on headings and names; `text-wrap: pretty` on paragraphs.
- 8-pt spacing via `rt-system` tokens; no flat colour band taller than **40px**.
- Visible focus ring; honour `prefers-reduced-motion`.
- Sticky chrome (header / mobile CTA / invite footer) must never cover CTAs or last paragraphs.
- Hindi: `?lang=hi` starts in Hindi, `<html lang>` matches, no mixed-script half-lines.

Design targets for Item 5 live in `docs/targets/item5-390.png` and `docs/targets/item5-1440.png`. Type/spacing source of truth: `docs/reviews/next/TYPE-SYSTEM.md` and `src/templates/royal-temple/rt-system.css`.

---

## Phase 1 — Design system rollout (UI/UX core)

### Item 5 — `.rt-head` + container/gutter on every section
Apply centred `.rt-head` headings and `.rt-container` / gutter / spacing tokens to Story, Events, Countdown, Venue, Family, Dress, Gallery, Shagun, RSVP, Footer. Capture 360, 390, 768, 1440.

**Done when:** every section uses the system; no ad-hoc padding that fights `--rt-sec-py` / `--rt-gutter`; screenshots show consistent rhythm.

### Item 6 — Invite mobile-first flow audit
Walk envelope → hero → story → events → venue → RSVP → share. Each step has one clear CTA. Fix any sticky-bar overlap (Share button, policy last paragraph). Fix remaining orphans / mixed alignment if still visible.

**Done when:** 360 + 390 scroll has zero covered CTAs and one alignment per section.

### Item 7 — Hindi parity pass
`/demo/royal-temple?lang=hi` full scroll: every user-visible string translated (Latin names OK). Card venue line and time phrases in Hindi. `<html lang="hi">` while Hindi is active.

**Done when:** Hindi coverage gate / manual spot-check ≥ previous 98% with no mixed-script lines.

---

## Phase 2 — Performance

### Item 8 — Client JS / TBT cut
Live mobile Lighthouse (baseline from 10X report): home perf ~67, invite ~**59**, TBT home ~2.9 s / invite ~**11.4 s**.  
Targets after this item: invite perf **≥ 80**, home **≥ 85**, TBT **≤ 300 ms**, LCP already ~1.6 s — keep it.

Actions:
- Keep **zod server-only** (client uses `rsvp-client` / hand checks; `qa:size` must not find ZodError in client chunks).
- Drop or lazy-load **framer-motion** where GSAP already covers motion.
- Hydrate below-fold scenes lazily (`LazySceneGate`); avoid mounting all scenes on first paint.
- Split marketing vs dashboard vendor chunks where webpack allows.

**Done when:** `npm run qa:size` passes; `npm run qa:weight` within budgets; live (or same-build) Lighthouse mobile meets targets above. Numbers go in the report.

---

## Phase 3 — Product surfaces (UI/UX)

### Item 9 — Landing + pricing
Add a real `/pricing` route **or** a stable `#pricing` redirect so `/pricing` is not a bare 404. Fix any remaining sample links that 404 (prefer `/demo/royal-temple`). Honest proof/FAQ only — no fake testimonials.

### Item 10 — `/templates/[id]` detail
Editorial detail page for `royal-temple`: live preview iframe, palette swatches, feature list, Create / Preview CTAs. Draft template ids stay 404 on live (existing proxy gate).

### Item 11 — Dashboard polish
Guest CSV import, RSVP insights (simple charts/KPIs), account/settings page, editor icon rail, empty / loading / error states + toasts. Auth-gated screenshots at 390 and 1440 (`KALASH_FORCE_LOCAL=1` for local seed).

### Item 12 — Share / WhatsApp / OG
Confirm per-wedding OG image routes work; WhatsApp share text includes couple + link; spot-check link preview.

---

## Phase 4 — Content and assets

### Item 13 — Audio + licenses
Replace temp CC0 veena loop with a cleared soft **shehnai** / ceremonial instrumental (30–60 s, MP3/AAC ≤ 400 KB, seamless loop). Replace the four SFX still marked Unknown in `docs/MUSIC.md` with clearly licensed clips. Update `docs/MUSIC.md` and `docs/ASSET_LICENSES.md`.

### Item 14 — README truth (if still stale)
Keep README aligned with: one listed template, manual UPI primary, Cloudflare Workers deploy, CI scripts. Do not reintroduce "eight templates / Razorpay required" as the default path.

---

## Phase 5 — Gate, deploy, report

1. Local gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
2. Visual / a11y: `npm run qa:visual-regress`, `npm run qa:a11y` (same server build).
3. Layout gates: `qa:empty`, `qa:align`, `qa:transitions`, `qa:type` against that server (and again on live after deploy).
4. Deploy: Node 22, `npm run deploy:cf`, worker name `kalash`, keep existing secrets.
5. Post-deploy: `npm run qa:live-errors`, `npm run qa:lhci` (or recorded Lighthouse mobile on `/` and `/demo/royal-temple`).
6. Re-scroll live invite at 390 and 1440; save frames in `qa-out/next/live-final/`. Contact sheet `qa-out/next/SUMMARY.jpg` for Items 5–8 at minimum.
7. Report: `docs/reviews/NEXT-REPORT.md`

### Report format (`docs/reviews/NEXT-REPORT.md`)

For each item number:
- status: `done` / `partial` / `skipped` + why
- commit hash
- before/after screenshot paths

Plus:
- Lighthouse mobile before/after for `/` and `/demo/royal-temple` (perf, LCP, TBT, CLS)
- `qa:visual-regress` / `qa:a11y` / `qa:size` results
- deploy version id
- short honest **"still not perfect"** list

## Owner-only (do not block on these)

Abhinav will: Google login end-to-end on phone; OAuth consent screen branding; GitHub secrets `SUPABASE_DB_URL` + `BACKUP_PASSPHRASE`. Payments stay manual UPI.

## Out of scope this run

New templates, paid Cloudflare/Supabase upgrades, Cashfree/Razorpay go-live, domain purchase, loosening any QA gate.

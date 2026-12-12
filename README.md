# Kalash · कलश

Volume-line templates: `src/templates/defs/*` + `KernelRender`. Royal Temple stays bespoke. `npm run kit:new` / `template:check`.


Premium Indian wedding invitation websites. **₹299 — GST included.** Site stays live for 1 year. Build and edit is free; pay only to publish. No monthly fee if you stay on the free tiers below.

**Live demo:** https://kalash.kalash-weddings.workers.dev  
**Stack:** Next.js 16 · Supabase · Cloudflare Workers (`@opennextjs/cloudflare`)  
**Repo:** [abhinav-sys/wedding-landing-sites](https://github.com/abhinav-sys/wedding-landing-sites) · branch `cursor/production-saas-6248`

Until cloud keys exist, the app still runs on a local JSON store (`.data/db.json`) so you can click through the whole product.

## What ships today

- **One live template:** `royal-temple` (envelope opening, parallax scenes, countdown, events, RSVP, gallery, venue, WhatsApp share, music). Other template ids exist as **draft** and return **404** on live hosts.
- Live editor with side-by-side preview, guest personalisation, EN / हि toggle.
- **Manual UPI** QR + UTR for admin approval (primary path). Razorpay code paths exist but are optional / not required to run.
- Referral ledger (paid couples unlock referral payouts) — see [docs/REFERRALS.md](docs/REFERRALS.md).

## What a referrer gets

- Phase 1: **₹299** per paid referral · Phase 2: **₹499** after the first 10 (admin can override).
- Pending for 7 days (refund window), then approved → payout to UPI.
- No self-referral. One commission per paid wedding. Refunds reverse commission.

## Scripts

```bash
npm ci
npm run dev          # http://localhost:3000 (Turbopack)
npm run typecheck
npm run lint
npm test
npm run build        # next build --webpack (same family as deploy)
npm run deploy:cf    # OpenNext + Cloudflare Workers (Node 22)
```

### QA / quality gates

```bash
npm run qa:prod              # build + serve (KALASH_PORT for parallel worktrees)
npm run qa:weight
npm run qa:shots
npm run qa:visual            # DOM layout / invite defects
npm run qa:visual-regress    # Playwright snapshots (m390 + d1440)
npm run qa:a11y              # axe (serious/critical fail)
npm run qa:empty && npm run qa:align && npm run qa:transitions && npm run qa:type
npm run qa:size              # client JS budgets + no zod in client
npm run qa:live-errors       # smoke live worker routes
npm run qa:lhci              # Lighthouse CI vs live
```

GitHub Actions: [`.github/workflows/quality.yml`](.github/workflows/quality.yml) on push/PR to `main` and `cursor/production-saas-6248`. Nightly encrypted DB backup: [`.github/workflows/db-backup.yml`](.github/workflows/db-backup.yml) (needs owner-set secrets).

Free stack limits: [docs/FREE_STACK.md](docs/FREE_STACK.md). Restore drill: [docs/RESTORE.md](docs/RESTORE.md).

## Try it locally (no accounts)

```bash
cp .env.example .env.local
npm run dev
```

1. Open `/templates` and `/demo/royal-temple`. Open the envelope.
2. `/login` → **Continue with demo** (hidden on production unless `KALASH_FORCE_LOCAL=1`).
3. Dashboard → edit a site; preview updates as you type.
4. Template & Pay → manual UPI (or optional Razorpay when keys exist).
5. Open `/w/<slug>`, send an RSVP, then Dashboard → RSVPs.
6. Referrals: demo code `DEMO01` after first boot; `/?ref=DEMO01` for attribution.

Local DB: `.data/db.json` (single-process only). Use Supabase before real customers.

Optional AI copy assist in the editor: set `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` (OpenAI-compatible / FreeLLMAPI). See `.env.example`.

## Free deployment (one founder)

Stay inside each product’s free quota. Details and limits: [docs/FREE_STACK.md](docs/FREE_STACK.md).

### 1. Supabase

1. Create a free project → run `supabase/migrations/001_*.sql` … `005_*.sql` in order.
2. Enable Email magic link + Google OAuth; add `https://YOUR_DOMAIN/api/auth/supabase/callback` to redirect URLs.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (never commit the service role).

When all three are set, the app leaves `.data/db.json`. Partial trio refuses to boot.

### 2. Payments

- **Manual UPI (default):** `NEXT_PUBLIC_UPI_ID` → QR + admin approve on `/admin`.
- **Razorpay (optional):** keys + webhook `payment.captured` / `refund.processed`. Without keys, production does not auto-mark paid.

### 3. Resend (optional)

Receipts via `RESEND_API_KEY` + `EMAIL_FROM`. Supabase sends its own auth mail.

### 4. Cloudflare Workers (current production)

```bash
# Node 22
npm run deploy:cf
```

Set `NEXT_PUBLIC_APP_URL` and `AUTH_SECRET` on the Worker. After the first URL exists, update Supabase redirects (and Razorpay webhook if used).

Vercel / Netlify remain viable alternatives; see earlier deploy notes in git history if you switch hosts. Prefer Node 22 (`.nvmrc`).

### 5. Admin

`ADMIN_EMAIL` becomes `admin` on first sign-in → `/admin` for UPI approve, refunds, referral phase, payouts.

## Environment

Every variable is listed in [`.env.example`](.env.example).

| Variable | Needed for |
| --- | --- |
| `AUTH_SECRET` | Session cookie (required in production) |
| `ADMIN_EMAIL` | Who can open `/admin` |
| `NEXT_PUBLIC_APP_URL` | Absolute links, sitemap, OAuth returns |
| `NEXT_PUBLIC_UPI_ID` | Manual UPI QR |
| Supabase trio | Real database, auth, storage |
| Razorpay trio + public key | Optional checkout + webhooks |
| `RESEND_API_KEY`, `EMAIL_FROM` | Receipts |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` | Optional AI copy assist |

## Agent / first-class design

- **Paste this:** [docs/ANTIGRAVITY_NEXT_PROMPT.md](docs/ANTIGRAVITY_NEXT_PROMPT.md) (fonts, colours, type, pipeline, D1–D7).
- Skills: `.agent/skills/kalash-design`, `.agent/skills/kalash-template-pipeline` (+ mirrors under `.cursor/skills/`).

## Notes

- Market research: [docs/RESEARCH.md](docs/RESEARCH.md)
- Referrals: [docs/REFERRALS.md](docs/REFERRALS.md)
- Music / SFX licenses: [docs/MUSIC.md](docs/MUSIC.md)
- Art / asset licenses: [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md)
- Do not commit `.env.local`, `.dev.vars`, or `.data/`

# Kalash · कलश

Premium Indian wedding invitation websites. **₹999 once per site.** No monthly fee if you stay on the free tiers below.

Abhinav can run this alone: Supabase (database, magic-link and Google login, photo storage), Razorpay (card/UPI checkout), Resend (receipts), and Vercel or Netlify (hosting). Until those keys exist, the app still runs on a local JSON file so you can click through the whole product.

## What a couple gets

- Eight templates (temple, peacock garden, Rajasthani palace, Kerala, floral, Anand Karaj, lotus pond, Mughal marble)
- Envelope opening, falling petals, parallax, countdown, timeline, 3D photo gallery, RSVP, map, WhatsApp, music toggle
- Live editor with a preview beside the form
- Razorpay Checkout popup, or a UPI QR plus UTR that an admin approves

## What a referrer gets

Everyone has a code and a link. When a new customer pays ₹999 through that code, the referrer earns a commission. See [docs/REFERRALS.md](docs/REFERRALS.md).

- Phase 1: **₹299** per paid referral
- Phase 2: **₹499** per paid referral
- Default rule: Phase 1 for a referrer’s first 10 paid referrals, Phase 2 after that
- An admin can force every new sale onto Phase 1 or Phase 2
- Earnings sit as pending for 7 days (refund window), then become approved
- The referrer requests a payout to a UPI ID. Admin approves it and marks it paid
- No self-referral. One commission per paid wedding. A refund reverses the commission

## Scripts

```bash
npm ci          # or npm install
npm run dev     # http://localhost:3000
npm run test
npm run typecheck
npm run lint
npm run build
```

## QA

Production screenshot and weight checks (parallel worktree safe via `KALASH_PORT`):

```bash
# Terminal A — build + serve on port 3000 (or set KALASH_PORT=3001 …)
npm run qa:prod

# Terminal B — weight + scroll screenshots against that server
$env:KALASH_PORT=3000
npm run qa:weight
npm run qa:shots -- http://127.0.0.1:3000/demo/royal-temple qa-out/royal-temple
```

Sheets land in `qa-out/<name>/sheet-m.jpg` and `sheet-d.jpg`. `qa-out/` is git-ignored.

## Try it locally (no accounts)

```bash
cp .env.example .env.local
npm run dev
```

1. Open `/templates` and a `/demo/...` page. The first screen is an envelope. Press **Open invitation**.
2. `/login` → **Continue with demo**.
3. Dashboard → edit a site. The preview updates as you type.
4. Template & Pay → **Pay ₹999 with Razorpay**. Without keys, a test popup uses the same publish path as a real payment.
5. Open `/w/<slug>`, send an RSVP, then Dashboard → RSVPs.
6. Dashboard → Referrals. The demo user’s code is `DEMO01` after the first boot.
7. In a private window, open `/?ref=DEMO01`, sign in with a **new email** (the magic link is shown on the page when Resend is empty), create a site, and pay.
8. Back as the demo user, the ledger shows **₹299 pending**.
9. Admin: on `/login`, email `ADMIN_EMAIL` (see `.env.example`). The page shows the magic link. Open it, then `/admin`. Set the refund window to `0` days and save if you want to unlock earnings immediately, approve the payout, then set the window back to `7`.

Seeded public demos (created on first local boot): `/w/demo-royal-temple` and the same pattern for every template, including `lotus-pond` and `mughal-marble`.

The local database is `.data/db.json`. It is not safe for more than one server. Use Supabase before real customers.

## Free deployment for one founder

You do not need a paid plan on any of these to launch. Stay inside each product’s free quota.

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com) (free).
2. SQL editor, in this order:
   - `supabase/migrations/001_init.sql`
   - `supabase/migrations/002_referrals_rls.sql`
   - `supabase/migrations/003_rsvp_functions.sql`
   - `supabase/migrations/004_shagun_photos.sql`
   - `supabase/migrations/005_guests_analytics.sql`
3. Storage: migration 002 creates a public bucket named `wedding-media`. Migration 004 uses that same bucket. The server uploads guest photos to `guests/<weddingId>/<random file>` with the service role. Guests never get a storage key. The public invitation only lists photos you have approved. Blessings the couple hides stay off the page. Pending files use random names, so they are not linked until you approve them. Without Supabase, the same flow saves files under `.data/guest-photos` and serves them at `/media/guests/...`, so a single machine still works with no keys.
4. Authentication → Providers → Email. Turn on email magic links. Add your site URL to **Redirect URLs**, including `https://YOUR_DOMAIN/api/auth/supabase/callback`.
5. Authentication → Providers → Google. Create a Google OAuth client and paste the client id and secret. Authorized redirect URI is the one Supabase shows (it ends with `/auth/v1/callback`).
6. Project settings → API: copy the project URL, the `anon` key, and the `service_role` key.

Put them in the host’s environment (never commit the service role key):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

When all three are set, the app stops using `.data/db.json`. If only some are set, the app refuses to boot so you do not silently split data.

### 2. Razorpay

1. Create a Razorpay account and finish KYC before live payments. Test mode works before KYC.
2. Settings → API keys. Generate **test** keys first (`rzp_test_...`).
3. Settings → Webhooks. URL: `https://YOUR_DOMAIN/api/payments/razorpay/webhook`. Events: `payment.captured` and `refund.processed`. Copy the webhook secret.
4. Env:

```
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=   # same as RAZORPAY_KEY_ID, safe to expose
```

Checkout is the Razorpay popup. The server creates the order, the browser pays, then `/api/weddings/[id]/pay/razorpay/verify` checks the signature. The webhook does the same job if the browser closes early. The same payment id cannot mark a wedding paid twice.

Without keys, local dev shows a labelled test popup. A production deploy without keys will not auto-mark sites as paid. Couples can still pay by UPI and wait for admin approval.

Manual UPI uses `NEXT_PUBLIC_UPI_ID` and shows a QR.

### 3. Resend (receipts and, if you are not on Supabase, magic links)

1. [resend.com](https://resend.com) free tier.
2. Verify a domain when you have one. Until then, Resend’s onboarding sender only delivers to your own address.
3. Env: `RESEND_API_KEY` and `EMAIL_FROM` (for example `Kalash <hello@yourdomain.com>`).

Supabase sends its own magic-link and Google emails. Resend sends the payment receipt either way.

### 4. Vercel or Netlify

**Vercel**

1. Import the GitHub repo.
2. Framework preset: Next.js. Node 22 (`.nvmrc`).
3. Add every variable from `.env.example` that you use. Set `NEXT_PUBLIC_APP_URL` to the real `https://` URL. Set `AUTH_SECRET` to a long random string (`openssl rand -base64 32`).
4. Deploy. After the first URL exists, add it in Supabase redirect URLs and in the Razorpay webhook.

**Netlify**

1. New site from Git. Build command `npm run build`. Publish directory `.next` is handled by the Next.js runtime on Netlify (use the Next.js plugin / OpenNext if Netlify asks).
2. Same environment variables as Vercel.
3. Node version 22.

Custom domain: add it in the host, point DNS, then change `NEXT_PUBLIC_APP_URL`, Supabase redirects, and the Razorpay webhook to that domain.

### 5. Admin

`ADMIN_EMAIL` is the address that becomes `admin` on first sign-in. Sign in with that email, open `/admin`, and you can approve UPI, refund (which reverses commission and unpublishes), edit phase settings, and mark payouts paid.

## Environment

Every variable is listed in `.env.example`.

| Variable | Needed for |
| --- | --- |
| `AUTH_SECRET` | Session cookie. Required in production. |
| `ADMIN_EMAIL` | Who can open `/admin` |
| `NEXT_PUBLIC_APP_URL` | Links in emails, sitemap, Razorpay return |
| `NEXT_PUBLIC_UPI_ID` | Manual UPI QR |
| Supabase trio | Real database, auth, storage |
| Razorpay trio + public key | Real checkout and webhooks |
| `RESEND_API_KEY`, `EMAIL_FROM` | Receipts |

## Cloud agent

`.cursor/environment.json` installs dependencies and starts the dev server on port 3000. Node is pinned in `.nvmrc`.

## Notes

- Research on starters and the ₹999 market: [docs/RESEARCH.md](docs/RESEARCH.md)
- Referral rules: [docs/REFERRALS.md](docs/REFERRALS.md)
- Licences for art, fonts, and photos: [ASSETS_LICENSES.md](ASSETS_LICENSES.md)
- Do not commit `.env.local` or `.data/`

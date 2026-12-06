# Kalash · कलश

Premium animated Indian wedding invitation websites — **₹999** per site.

Built for Abhinav (India). Runs on free tiers: local JSON store out of the box, optional Supabase + Razorpay + Vercel.

## Quick start (local, zero cloud cost)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo flow

1. Landing → **Templates** → **View live demo** (`/demo/royal-temple`, etc.)
2. **Login** → **Continue with demo**
3. Dashboard → create wedding → edit with live preview
4. Template & Pay → **Pay with Razorpay (test)** (auto-marks paid when keys are empty)
5. Open `/w/your-slug` — watermark gone when paid
6. Submit RSVP on the live site → Dashboard → RSVPs → CSV export
7. Admin: login magic-link as `ADMIN_EMAIL` (default `abhinav.soni@inchbrick.com`) → `/admin`

Seeded demos: `/w/demo-royal-temple`, `/w/demo-peacock-garden`, `/w/demo-rajasthani-palace`, `/w/demo-kerala-temple`, `/w/demo-minimal-floral`, `/w/demo-anand-karaj`.

## Scripts

- `npm run dev` — development server
- `npm run build` / `npm start` — production
- `npm run lint` / `npm run typecheck`

## Stack

- Next.js App Router + Tailwind + Framer Motion
- Local `.data/db.json` store (no monthly fee)
- Optional Supabase (schema in `supabase/migrations/001_init.sql`)
- Razorpay test mode + manual UPI/UTR admin approval

## Free deployment (solo founder)

### 1. Supabase (optional)

1. Create a free project at [supabase.com](https://supabase.com)
2. SQL Editor → paste `supabase/migrations/001_init.sql`
3. Auth → enable Email magic link (and Google if desired)
4. Storage → create public bucket `wedding-photos`
5. Copy URL + anon key + service role into Vercel env vars

Until Supabase is wired, the app uses the local JSON store (fine for Vercel only if you attach a durable store — prefer Supabase for production).

### 2. Razorpay

1. Create account → **Test mode** keys
2. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
3. Webhook URL: `https://YOUR_DOMAIN/api/payments/razorpay/webhook` with `RAZORPAY_WEBHOOK_SECRET`
4. Without keys, Pay button auto-publishes in test stub mode (local demos)

### 3. UPI manual path

Set `NEXT_PUBLIC_UPI_ID` (and optional QR image later). Customers submit UTR → you approve in `/admin`.

### 4. Vercel

1. Push this repo to GitHub
2. Import on [vercel.com](https://vercel.com) (Hobby free)
3. Add env vars from `.env.example`
4. Deploy

Netlify: same Next.js app via `@netlify/plugin-nextjs` or OpenNext.

### 5. Admin

Set `ADMIN_EMAIL` to your email. Sign in via magic link (local mode prints the link on the login page).

## Templates (6)

| ID | Name |
| ---- | ---- |
| `royal-temple` | Royal Temple |
| `peacock-garden` | Peacock Garden |
| `rajasthani-palace` | Rajasthani Palace |
| `kerala-temple` | Kerala Temple |
| `minimal-floral` | Minimal Floral |
| `anand-karaj` | Anand Karaj (Punjabi/Sikh-friendly) |

All share one `WeddingData` schema — switch templates anytime.

## License notes

See `ASSETS_LICENSES.md`.

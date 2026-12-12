# Kalash Cloudflare Workers deploy report

**Date:** 2026-12-08  
**Branch:** `cursor/production-saas-6248`  
**Commit:** `4d823e1` (`4d823e130735b9fcc6c297beb86f7b0a0b58081f`)  
**Account:** `263f65d7963ac5880d2ae8dd8c273b1d`  
**Worker:** `kalash`  
**Live URL:** https://kalash.kalash-weddings.workers.dev  

## Deploy

- Node 22 via `scripts/fetch-node22.ps1`
- `NEXT_PUBLIC_APP_URL=https://kalash.kalash-weddings.workers.dev` at build + Wrangler `vars`
- Existing Worker secrets kept (`AUTH_SECRET`, `ADMIN_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`); Razorpay secrets were empty locally and not set; **no Cashfree**
- Payment mode: **manual UPI**

### Worker size (Wrangler upload)

| Metric | Value |
|--------|--------|
| Total Upload (uncompressed) | **12858.33 KiB** (~12.56 MiB) |
| gzip | **2980.02 KiB** (~2.91 MiB) |
| Worker startup time | 204 ms |
| Version ID | `a080ff31-4984-4e30-8687-1983236ade06` |

Free-plan note: gzip is under the historical **3 MB** compressed figure; uncompressed is under the current **64 MiB** Worker size limit. No paid upgrade. No CPU-limit deploy failure observed during smoke.

## Local gate (pre-commit)

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | PASS |
| `npx eslint src --max-warnings=0` | PASS |
| `npx vitest run` | PASS (53 tests) |
| `npx next build --webpack` | PASS |

## Smoke (live)

Base: `https://kalash.kalash-weddings.workers.dev`

| Path | HTTP | Notes |
|------|------|--------|
| `/` | 200 | Loads; title OK |
| `/templates` | 200 | Content OK |
| `/demo/royal-temple` | 200 | Playwright: **0** console errors |
| `/about` | 200 | Content OK |
| `/contact` | 200 | Content OK |
| `/privacy` | 200 | No Razorpay/Cashfree brand names; manual UPI wording live |
| `/terms` | 200 | Manual UPI wording live |
| `/refunds` | 200 | Manual UPI wording live |
| `/login` | 200 | Page loads |
| `/api/auth/supabase/callback` | **307** → `/login?error=invalid_token` | **Not 500** (missing/invalid code expected) |

### Images

| Asset | HTTP |
|-------|------|
| `/templates/royal-temple/scenes/s1-sky-m-1080w.webp` | 200 |
| `/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp` | 200 |
| `/favicon.ico` | 200 |

### Console / auth note

On `/login`, the browser console showed a **400** from Supabase Google authorize (`…supabase.co/auth/v1/authorize?…redirect_to=…/api/auth/supabase/callback`). This is expected until the redirect URL below is allowlisted in Supabase (and Google OAuth is configured). Page still loads.

## Action required (Supabase)

Add this **Redirect URL** in Supabase Auth:

```
https://kalash.kalash-weddings.workers.dev/api/auth/supabase/callback
```

## Product deltas in this deploy commit

- Privacy / terms / refunds: payment described as **manual UPI**; named Razorpay/Cashfree processors removed from policy copy
- Dashboard mobile bottom nav: **Templates** tab removed (Home / New / Refer gated / header Sign out kept)

## Google OAuth fix (2026-12-09)

- **Root cause:** OpenNext/Workers dropped or mishandled PKCE cookies when using `cookies().set` alone; Next `<Link>` also **prefetched** `/api/auth/google` (RSC), starting PKCE early. Tail showed `exchange_failed` / `invalid flow state` when verifiers were missing or mismatched; with a cookie jar, callback correctly read `sb-…-code-verifier` names.
- **Fix:** Route-handler Supabase cookie bridge (`createRouteCookieBridge`) attaching Set-Cookie onto `NextResponse`; `attachSessionCookie` on dashboard redirect; login uses native GET `<form action="/api/auth/google">`; Google failures map to `?error=google` (“Google sign-in failed, try again”); `Secure` PKCE cookies in production.
- Live worker version after fix deploy: `88bf897e-0933-4e83-a766-47e364bdb6fd` (upload ~12017 KiB / gzip ~2759 KiB).

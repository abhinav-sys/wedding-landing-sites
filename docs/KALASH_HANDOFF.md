# Kalash wedding-invite SaaS — handoff (as of 8 Dec 2026, 11:18 AM IST)

You are taking over from another assistant. I'm Abhinav Soni (India, IST). I code myself in Cursor on my Windows laptop (C:\Users\Aspire7\Desktop\wedding-landing-sites). Give me ready-to-paste Cursor prompts and do small local steps (git, installs) yourself. Do NOT use Cursor cloud agents. Never print secret keys/passwords/OTPs in chat. Never commit .env.local or .dev.vars.

## Product
- "Kalash": premium animated Indian wedding invitation websites, ₹999 per site.
- Referral payout: ₹299 per sale for a referrer's first 10 sales, then ₹499.
- Quality bar: the invite must beat competitor reels, scoring 9+/10. Check it visually with mobile (390x844) and desktop (1440x900) screenshots of /demo/royal-temple, compared against docs/art-previews/royal-temple/.

## Code
- Repo: github.com/abhinav-sys/wedding-landing-sites (personal account abhinav-sys only, never the work account).
  - Branch cursor/production-saas-6248, PR #1.
- Stack:
  - Next.js 16 with GSAP ScrollTrigger and Lenis.
  - Supabase project "kalash-shaadi" (ref wryzevdruwwifmfeooma), migrations 001–004 applied.
  - Resend for email.
  - Payments: switching to Cashfree (Razorpay account was rejected); manual UPI fallback.
- Commits so far: c6fa0e0, 672816d, 3733160, 451c140 (QA fixes), e283a32 (policy pages).
- UNCOMMITTED on the laptop (Cloudflare/OpenNext setup, "prompt B"): .gitignore, next.config.ts, package.json, package-lock.json, src/lib/demo-data.ts, src/lib/env.ts, open-next.config.ts, wrangler.jsonc, src/lib/env.test.ts. Review them, then commit.

## Prompts waiting for me to run in Cursor (files in docs/)
1. docs/CASHFREE_CURSOR_PROMPT.md: Cashfree integration.
   - Provider switch in src/lib/payments/provider.ts and a new cashfree.ts.
   - Routes: /api/weddings/[id]/pay/cashfree, .../status, /api/payments/cashfree/webhook.
   - Migration 005_cashfree.sql.
   - Editor UI, env vars, refunds, policy wording, tests, commit.
2. docs/ROYAL_TEMPLE_QA2_FIX_PROMPT.md: visual fixes from QA round 2.
   - Current scores: scenes 8–9, full scroll about 6.5.
   - Fix the dark gaps between scenes (exit fades), the mobile header clipping "Saat Phere" and the music-button overlap, pale titles, mobile opening framing, React hydration error #418, and the 3.4 MB mobile weight (1.2 MB target).
   - After that commit, run QA round 3 with screenshots.

## Go-live checklist (what's left)
1. Run both Cursor prompts above and commit.
2. Buy the domain kalash.online.
   - It's available (RDAP 404). At Porkbun it's about $1.96 (~₹182) for year 1 and renews at $28.84/yr.
   - Not started yet: no Porkbun account and no cart. Show me the exact total before paying.
   - Then point its nameservers to Cloudflare.
3. Deploy on Cloudflare Workers Free with @opennextjs/cloudflare.
   - The Cloudflare account already exists (my login is saved).
   - Free plan limit is 10 ms CPU per request; Workers Paid is $5/month if needed.
   - Set the env vars, including NEXT_PUBLIC_APP_URL=https://kalash.online and ADMIN_EMAIL.
4. Supabase: add the auth redirect https://kalash.online/api/auth/supabase/callback.
5. Resend: the account exists (workspace "grokbot"), with no API key or domain yet.
   - Add the kalash.online domain and its DNS records in Cloudflare.
   - Set up Supabase custom SMTP.
   - Set RESEND_API_KEY and EMAIL_FROM.
6. Cashfree: the merchant account exists (login abhinav.csrl2020@gmail.com).
   - Get sandbox keys and set PAYMENT_PROVIDER=cashfree, CASHFREE_APP_ID, CASHFREE_SECRET_KEY, CASHFREE_ENV=sandbox and NEXT_PUBLIC_CASHFREE_MODE.
   - Add the webhook https://kalash.online/api/payments/cashfree/webhook and whitelist the domain.
   - Run a test checkout.
7. I complete Cashfree KYC and bank details myself, at onboarding step 3 of 4 (https://merchant.cashfree.com/onboarding?formType=NEW).
   - Business category is set to IT Services; turnover is under ₹10L.
8. Switch to production keys, make a live ₹999 payment, then refund it.
9. Later: promote it through my reel pipeline.

## Accounts (passwords are NOT here; they're in my old Grok vault or my browser)
- Cloudflare (account ID eee44290fc3d4e16a1fb6716a0beae29)
- Resend
- Supabase
- Cashfree (abhinav.csrl2020@gmail.com)
- GitHub abhinav-sys
- Razorpay (rejected, not used)

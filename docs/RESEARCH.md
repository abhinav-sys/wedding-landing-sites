# Research — what to base Kalash on

Date checked: 6 December 2026. Stars and last-push dates come from the public GitHub API that day. Licences are the SPDX id GitHub reports. “No licence file” means you cannot copy the code.

## Recommendation

**Keep this codebase.** Do not throw it away for a SaaS starter.

Kalash already has the thing those starters do not: Indian wedding templates, a couple editor, RSVP, UPI, and a ₹999 one-time price. The starters are built for monthly Stripe subscriptions, teams, and blogs. Swapping to one of them would mean rebuilding the invitation, which is the product.

Borrow patterns, not trees of files:

- Supabase Auth (magic link + Google) and Row Level Security, the way `nextjs/saas-starter` and the Supabase docs do it
- Razorpay order → Checkout.js → HMAC check → webhook, the way Razorpay’s own Node SDK and the small MIT examples do it
- A commission ledger with statuses, which we wrote here because the affiliate kits we looked at are either unlicensed, tied to Stripe, or the wrong shape (percent of a subscription, not a flat ₹299 / ₹499 per wedding)

Do not copy Makerkit’s paid kit, anything with no licence, or GPL code into this repo. GPL would force the whole app to be GPL. This repo stays a private product for Abhinav.

## SaaS starters

| Repo | Stars | Licence | Last push | Fit for Kalash |
| --- | --- | --- | --- | --- |
| [nextjs/saas-starter](https://github.com/nextjs/saas-starter) | 16,288 | MIT | 2025-12-11 | Strong. Next.js, Postgres, Stripe, shadcn. Good reference for auth, dashboard layout, and env. Stripe billing is the wrong payment model. |
| [ixartz/SaaS-Boilerplate](https://github.com/ixartz/SaaS-Boilerplate) | 7,503 | MIT | 2026-12-01 | Strong and active. Roles, i18n, landing page. Clerk-style auth and a lot of surface area we do not need. |
| [vercel/nextjs-subscription-payments](https://github.com/vercel/nextjs-subscription-payments) | 7,700 | MIT | 2025-01-23 | The classic Supabase + Stripe subscription demo. Useful for `@supabase/ssr` cookies. Subscriptions do not match ₹999 once. |
| [boxyhq/saas-starter-kit](https://github.com/boxyhq/saas-starter-kit) | 4,972 | Apache-2.0 | 2026-07-20 | Enterprise (SAML, teams). Apache-2.0 is fine to read. Too heavy to adopt. |
| [KolbySisk/next-supabase-stripe-starter](https://github.com/KolbySisk/next-supabase-stripe-starter) | 821 | MIT | 2026-04-15 | Clean Supabase + Stripe + shadcn starter. Same Stripe mismatch. |
| [makerkit/nextjs-saas-starter-kit-lite](https://github.com/makerkit/nextjs-saas-starter-kit-lite) | 468 | MIT | 2026-10-15 | MIT lite kit. The full Makerkit product is commercial. Use only the lite repo, and only as a reference. We did not copy it. |
| [dodopayments/dodo-supabase-subscription-starter](https://github.com/dodopayments/dodo-supabase-subscription-starter) | 32 | GPL-3.0 | 2026-12-03 | **Do not copy.** GPL-3.0. Also the wrong payment company. |

Other search hits (`adrianhajdin/saas-template`, several “Next.js SaaS” demos) have **no licence file**. Treat them as all rights reserved.

## Razorpay

| Repo | Stars | Licence | Last push | Note |
| --- | --- | --- | --- | --- |
| [razorpay/razorpay-node](https://github.com/razorpay/razorpay-node) | 243 | MIT | 2026-08-28 | Official SDK. Already a dependency. Use it for `orders.create`. Signature checks are a few lines of HMAC and are documented by Razorpay. |
| [PremPrakashCodes/payment-gateways](https://github.com/PremPrakashCodes/payment-gateways) | 237 | MIT | 2024-12-12 | Checkout.js example. Stale, but the popup flow matches what we shipped. |
| [AmanVarshney01/oxabags](https://github.com/AmanVarshney01/oxabags) | 93 | MIT | 2025-03-27 | Real shop using Razorpay + Next.js. Good to read. Not a starter. |

`chiragksharma/BuildFast` and `manuarora700/integrate-payments` show Razorpay in Next.js but have **no licence**. We did not copy them.

We followed Razorpay’s public contract: create an order in paise on the server, open Checkout.js with `order_id`, verify `HMAC_SHA256(order_id + "|" + payment_id)` with the key secret, and verify webhooks with `HMAC_SHA256` of the raw body.

## Wedding invitation repos

GitHub search for wedding-invitation Next.js templates returned small projects (0–3 stars). Several have **no licence** (`andikaputradev/wedding-invitation-nextjs`, `gorillaworkout/undangan-nikah`). Two MIT ones (`vietdat/wedding-invitation-starter`, `fedyfsgerana/wedding-invitation-template`) are single-couple sites, not a multi-tenant SaaS, and they are not maintained as products.

The reference reel is a marketing video of a royal parallax invite (temple, couple under an arch, peacock garden, mandap, gallery, RSVP, countdown, elephant in a lotus pond). That look is the bar for the templates. The drawings in this repo are original SVG. We did not trace or copy frames from the reel, and we did not download stock illustrations.

## Affiliate modules

We did not find a maintained MIT “referral ledger for a one-time Indian payment” that was smaller than writing the rules ourselves. Most affiliate kits assume a percent of a Stripe subscription, cookies in a marketing site, or they have no licence. The phase rule (₹299 for the first 10 paid referrals, then ₹499, with an admin override) is specific to this business, so it lives in `src/lib/referral.ts` and is covered by tests.

## Market notes — Indian digital wedding invites around ₹999

Checked against public pricing pages in December 2026. Prices move. Confirm before you advertise against a named competitor.

What couples are being offered at about ₹999, paid once:

- **MagicInvite** (`magicinvite.in`) — preview free, publish at ₹999 (they also show a crossed ₹1,499 launch price). RSVP with yes/no/maybe, headcount, per-function attendance, up to five events, calendar buttons, countdown, a short story, a few photos, optional YouTube music, WhatsApp share, Google login. Six themes. They say the site stays up for a year.
- **shaadi.digital** — Essential ₹999: one ceremony, one language, RSVP, WhatsApp link, edit anytime. Premium ₹2,499: up to six ceremonies, two languages, meal preference, map, gallery.
- **Wisherly / Celestial Vows** (`wisherly.co`) — ₹999 including GST. Animated stickers of the couple, a page per function, RSVP, shagun by UPI, QR for printed cards, a dashboard. They compare this with video invites at roughly ₹1,300–₹2,500 and printed cards at ₹40–₹300 each.
- **Varumo** (`varumo.com`) — Essentials ₹999 for three months live, then higher prices for six and twelve months. They advertise many templates, RSVP export, maps, countdown, gallery. The limit is how long the site stays up, not which features you get.
- **Shaadify** (`shaadify.org`) — a free site with three themes and RSVP, then ₹999 once for more themes, an opening animation, a guest photo wall, and a larger guest list. ₹3,499 adds a custom domain and removes their footer.

Features that show up again and again, and that Kalash should keep matching:

- One link that opens on a phone, shared on WhatsApp, no app for guests
- More than one function (haldi, mehndi, sangeet, wedding, reception) with time, dress, and map
- RSVP with a headcount, visible in the couple’s dashboard, exportable
- Countdown, gallery, music toggle, “open the invitation” animation
- A watermark or locked RSVP until ₹999 is paid
- Edit after publish
- Pay once. Couples react badly to a monthly bill for a wedding that is over in a week

Where Kalash can be clearer than the pack:

- **₹999 includes every template and every event**, not a one-ceremony teaser that pushes a ₹2,499 upgrade
- The referral rupees (₹299 / ₹499) are a founder growth loop the sites above do not lead with
- UPI with a human approve step, for families who will not put a card into a popup
- The site is the couple’s page, hosted by Abhinav, not a PDF in a chat

Gaps we have not built, which competitors sometimes have: per-function RSVP checkboxes, meal choice, a guest photo wall, a shagun UPI page, “add to calendar”, a password on the site, and Hindi/regional typesetting beyond the bilingual lines already in the form. Those are the next product bets, not reasons to change the stack.

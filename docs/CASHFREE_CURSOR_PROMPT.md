TASK: Replace Razorpay with Cashfree Payment Gateway as Kalash's default payment gateway, behind a small payment-provider switch. Keep manual UPI working exactly as it is.

CONTEXT
- Next.js 16 (App Router) + Supabase, deployed to Cloudflare Workers via @opennextjs/cloudflare (wrangler.jsonc has compatibility_flags ["nodejs_compat"]).
- Price ₹999 (99900 paise). Referral commission: ₹299 for a referrer's first 10 sales, then ₹499 (app_settings 'referral'). Do NOT change pricing or referral logic.
- Razorpay rejected our live account, so Cashfree becomes the default gateway.
- The working tree has UNCOMMITTED Cloudflare/OpenNext changes from an earlier task (.gitignore, next.config.ts, package.json, package-lock.json, src/lib/demo-data.ts, src/lib/env.ts, open-next.config.ts, wrangler.jsonc, src/lib/env.test.ts). Keep them. Do not revert them, and do not stage or commit them in this task.
- Never print, log or commit secrets. Never commit .env.local or .dev.vars.

CURRENT CODE THIS BUILDS ON (read these first)
- src/app/api/weddings/[id]/pay/razorpay/route.ts: creates the order. Auth = requireSession + owner/admin check. Assigns the referral with assignWeddingReferral (request referralCode + REFERRAL_COOKIE). Amount = assigned?.amountPaise || 99900. Saves razorpayOrderId, amountPaise, discountPaise, referralCode on the wedding. If no keys: returns the labelled test order when paymentStubAllowed(), else 503.
- src/app/api/weddings/[id]/pay/razorpay/verify/route.ts: HMAC checkout signature check, then finalizeWeddingPayment(id, { method: "razorpay", paymentId, orderId, amountPaise }). Supports body { test: true } for the stub.
- src/app/api/payments/razorpay/webhook/route.ts: raw body = await req.text(), x-razorpay-signature, payment.captured/order.paid -> finalizeWeddingPayment, refund.* -> refundWedding. It falls back to listWeddings() and scans for the order id (O(n)). Don't copy that pattern.
- src/lib/checkout.ts: finalizeWeddingPayment = markPaid + receipt email on fresh. All providers go through this.
- src/lib/store-local.ts / src/lib/store-supabase.ts: markPaid is idempotent (payments.payment_id unique, plus the conditional update .or("payment_status.neq.paid,refunded.eq.true")) and calls ensureCommission. MarkPaidOpts.method = "razorpay" | "upi" | "manual" | "test".
- src/lib/schema.ts: WeddingRecord has razorpayOrderId / razorpayPaymentId. paymentLedgerSchema.provider = "razorpay" | "upi" | "manual" | "test".
- src/components/dashboard/WeddingEditor.tsx: payRazorpay(), loadRazorpayScript(), the test popup (confirmTestPayment), the "Pay ₹999 with Razorpay" button, and the Manual UPI block (QR + UTR -> POST /api/weddings/[id]/pay/upi).
- src/lib/env.ts: OPTIONAL_ENV_NAMES, razorpayConfigured(), paymentStubAllowed().
- Migrations 001-004 exist. 002 created public.payments with check (provider in ('razorpay','upi','manual','test')). The wedding columns razorpay_order_id / razorpay_payment_id are in 001.

CASHFREE CONTRACT (from official docs; API version 2026-01-01 = "latest")
- Base URLs: sandbox https://sandbox.cashfree.com/pg, production https://api.cashfree.com/pg.
- Every server call sends headers: x-api-version: 2026-01-01, x-client-id: CASHFREE_APP_ID, x-client-secret: CASHFREE_SECRET_KEY, Content-Type: application/json, Accept: application/json. Optionally x-idempotency-key (UUID) on create order / create refund.
- Create order: POST {base}/orders
  body: {
    "order_id": "<our id, alphanumeric/_/- only, 3-45 chars>",
    "order_amount": 999.00,            // RUPEES, not paise -> amountPaise / 100
    "order_currency": "INR",
    "customer_details": { "customer_id": "<user id, sanitized alphanumeric>", "customer_email": "...", "customer_phone": "<10-digit>" },
    "order_meta": {
      "return_url": "https://<domain>/dashboard/<weddingId>?cf_order_id={order_id}",
      "notify_url": "https://<domain>/api/payments/cashfree/webhook"
    },
    "order_tags": { "weddingId": "<weddingId>", "referralCode": "<code or empty>" }
  }
  customer_id and customer_phone are REQUIRED (customer_email optional). Response: order_id, cf_order_id, payment_session_id, order_status ("ACTIVE").
  return_url / notify_url max 250 chars; notify_url must be https in production. Include the {order_id} placeholder in return_url.
- Browser: npm package @cashfreepayments/cashfree-js (client only):
    const { load } = await import("@cashfreepayments/cashfree-js");
    const cashfree = await load({ mode: "sandbox" | "production" });
    await cashfree.checkout({ paymentSessionId, redirectTarget: "_self" });
  Cashfree then redirects the browser (GET) to return_url. The redirect carries no trustworthy status.
- Verify: GET {base}/orders/{order_id} -> order_status is ACTIVE | PAID | EXPIRED. Paid only when order_status === "PAID". Optionally GET {base}/orders/{order_id}/payments to get the successful cf_payment_id.
- Webhook signature: signedPayload = x-webhook-timestamp + rawBody (exact raw text, never re-serialized JSON; decimals like 999.00 matter). expected = base64(HMAC-SHA256(signedPayload, CASHFREE_SECRET_KEY)). Compare with x-webhook-signature using a constant-time compare.
- Webhook event types (body.type): PAYMENT_SUCCESS_WEBHOOK, PAYMENT_FAILED_WEBHOOK, PAYMENT_USER_DROPPED_WEBHOOK, PAYMENT_CHARGES_WEBHOOK, REFUND_STATUS_WEBHOOK (refund_status SUCCESS | CANCELLED), AUTO_REFUND_STATUS_WEBHOOK. Payment payload: data.order.order_id, data.order.order_amount, data.order.order_tags.weddingId, data.payment.cf_payment_id, data.payment.payment_status ("SUCCESS").
- Refund: POST {base}/orders/{order_id}/refunds body { refund_amount (rupees), refund_id (3-40 alphanumeric, e.g. "rf_" + order_id), refund_note?, refund_speed?: "STANDARD" }.
- Docs:
  https://www.cashfree.com/docs/api-reference/payments/latest/overview
  https://www.cashfree.com/docs/api-reference/payments/latest/orders/create-order
  https://www.cashfree.com/docs/api-reference/payments/latest/orders/get-order
  https://www.cashfree.com/docs/payments/online/web/redirect
  https://www.cashfree.com/docs/payments/online/webhooks/signature-verification
  https://www.cashfree.com/docs/api-reference/payments/latest/payments/webhooks
  https://www.cashfree.com/docs/api-reference/payments/latest/refunds/webhooks
  https://www.cashfree.com/docs/payments/manage/refunds/overview

WHAT TO BUILD

1) Provider switch + abstraction
- Add src/lib/payments/provider.ts with activePaymentProvider(): "cashfree" | "razorpay" from PAYMENT_PROVIDER, default "cashfree" (also when unset or invalid; log a warning on invalid).
- Add src/lib/payments/cashfree.ts: a thin fetch-based client (NO cashfree-pg SDK, no new heavy deps):
    cashfreeBaseUrl(), cashfreeConfigured(), createCashfreeOrder(...), getCashfreeOrder(orderId), getCashfreeOrderPayments(orderId), createCashfreeRefund(...), verifyCashfreeWebhookSignature(rawBody, timestamp, signature, secret).
  Use node:crypto (createHmac + timingSafeEqual; nodejs_compat is enabled) or Web Crypto. Make the compare constant-time on the base64 strings.
  Keep amounts in paise internally; convert to rupees only at the API boundary (Number((paise/100).toFixed(2))).
- Add "cashfree" to MarkPaidOpts.method (store-local.ts), paymentLedgerSchema.provider (schema.ts), and any admin provider labels.

2) Create order route: POST /api/weddings/[id]/pay/cashfree
- Mirror the Razorpay route's guards: requireSession, wedding exists, owner/admin, alreadyPaid short-circuit, assignWeddingReferral with the same cookie/body logic, amountPaise = assigned?.amountPaise || 99900.
- Body (zod): { referralCode?: string, phone?: string }.
- customer_phone: use body.phone, else wedding.data.whatsappNumber, normalized to a 10-digit Indian mobile (strip +91 / spaces). If none is valid, return 422 { ok:false, needsPhone:true, error:"Enter a mobile number for payment" } so the client shows a phone input. Never send a fake phone number.
- If !cashfreeConfigured(): if paymentStubAllowed() return the same labelled test order shape the Razorpay route returns (testMode: true, provider: "cashfree"); else 503 "Online payment is not available yet. Use UPI and we'll approve it."
- Our order_id: `klsh_${weddingId}_${nanoid(8)}`, sanitized to [A-Za-z0-9_-], max 45 chars.
- return_url = appUrl(`/dashboard/${weddingId}?cf_order_id={order_id}`), notify_url = appUrl("/api/payments/cashfree/webhook"). Base from appUrl() in src/lib/http.ts.
- On success save on the wedding: providerOrderId = order_id, paymentProvider = "cashfree", amountPaise, discountPaise, referralCode. Also write razorpayOrderId = order_id for backward compatibility with old reads (see migration).
- Respond: { ok:true, provider:"cashfree", paymentSessionId, orderId, amountPaise, mode: "sandbox"|"production", referralCode, discountPaise }. Never return the secret key.

3) Return-page verification: GET /api/weddings/[id]/pay/cashfree/status?order_id=...
- requireSession + owner/admin. order_id must equal the wedding's stored providerOrderId (reject otherwise with 400).
- Call GET {base}/orders/{order_id}. If order_status === "PAID": check the amount (Math.round(order_amount*100) === wedding.amountPaise), get cf_payment_id from GET /orders/{order_id}/payments (the SUCCESS payment) if easy, else use `cf_${order_id}`, then finalizeWeddingPayment(id, { method: "cashfree", paymentId, orderId, amountPaise }).
- Respond { ok:true, status: "PAID" | "ACTIVE" | "EXPIRED", fresh, wedding }.
- Keep the test stub: POST { test: true } on this route (or reuse the existing razorpay verify test path) gated by paymentStubAllowed(), with method "test".

4) Webhook: POST /api/payments/cashfree/webhook
- raw = await req.text() FIRST. Read x-webhook-signature and x-webhook-timestamp.
- If CASHFREE_SECRET_KEY missing: 503 in production, otherwise accept only in dev.
- Verify the signature BEFORE JSON.parse. Invalid -> 401.
- Parse JSON. Find the wedding: (a) data.order.order_tags.weddingId, (b) else look up by provider order id with a NEW indexed store function getWeddingByProviderOrderId(orderId) (Supabase: .eq("provider_order_id", orderId).maybeSingle(), local: scan). Do not reuse the listWeddings() scan.
- PAYMENT_SUCCESS_WEBHOOK with data.payment.payment_status === "SUCCESS": amount check, then finalizeWeddingPayment(..., { method: "cashfree", paymentId: String(cf_payment_id), orderId }). Idempotent via markPaid.
- REFUND_STATUS_WEBHOOK / AUTO_REFUND_STATUS_WEBHOOK with refund_status === "SUCCESS": refundWedding(weddingId, type).
- PAYMENT_FAILED_WEBHOOK / PAYMENT_USER_DROPPED_WEBHOOK / others: 200 { ignored }.
- Unknown order / no wedding: 200 { marked:false } (so Cashfree doesn't retry forever). Internal errors: 500.
- Always respond fast and do no heavy work (Workers 10 ms CPU budget): one HMAC, one indexed lookup, one finalize.

5) Migration supabase/migrations/005_cashfree.sql (additive, safe on existing data)
- alter table public.weddings add column if not exists payment_provider text not null default '';
- alter table public.weddings add column if not exists provider_order_id text not null default '';
- alter table public.weddings add column if not exists provider_payment_id text not null default '';
- Backfill: provider_order_id = razorpay_order_id where provider_order_id = '' and razorpay_order_id <> ''; same for provider_payment_id; payment_provider = 'razorpay' where payment_provider = '' and razorpay_order_id <> ''.
- create index if not exists weddings_provider_order_id_idx on public.weddings (provider_order_id) where provider_order_id <> '';
- payments.provider check: drop constraint if exists payments_provider_check; add check (provider in ('razorpay','cashfree','upi','manual','test')). (Confirm the real constraint name with a query on pg_constraint if unsure.)
- Do NOT drop or rename razorpay_* columns. Do not change RLS (payments stays service-role only).
- Mirror the new fields in src/lib/schema.ts (WeddingRecord), the local JSON store, and the Supabase row mappers (toWedding / weddingToRow) with defaults "". The local store must not crash on old .data/db.json rows that lack them.

6) Client (src/components/dashboard/WeddingEditor.tsx)
- payOnline(): if provider is cashfree, POST /api/weddings/[id]/pay/cashfree. If 422 needsPhone, show a small mobile-number input and retry with phone. If testMode, open the existing labelled test popup (retitle it "Test checkout", remove "Razorpay"). Else dynamically import @cashfreepayments/cashfree-js, await load({ mode: json.mode }), then checkout({ paymentSessionId, redirectTarget: "_self" }).
- The provider comes from the server response. You can also expose it via NEXT_PUBLIC_CASHFREE_MODE only for the SDK mode. No secrets in client code.
- Return handling: on mount of the editor, if searchParams has cf_order_id, call GET /api/weddings/[id]/pay/cashfree/status?order_id=... and show "Paid and published…" / "Payment pending, we'll confirm shortly" / "Payment expired, try again". Then clean the query param with router.replace. Pass searchParams from src/app/dashboard/[id]/page.tsx if needed.
- Button label: "Pay ₹999 securely" (no gateway name). Keep the Manual UPI block (QR + UTR) unchanged.
- If PAYMENT_PROVIDER=razorpay, keep the existing Razorpay popup path working unchanged. Load the Razorpay checkout.js script only in that case.
- Add @cashfreepayments/cashfree-js to dependencies. Keep the "razorpay" dependency.

7) Env
- src/lib/env.ts: add cashfreeConfigured() = CASHFREE_APP_ID && CASHFREE_SECRET_KEY, and cashfreeEnv() = CASHFREE_ENV ("sandbox" default; "production").
- paymentStubAllowed(): false if the ACTIVE provider is configured. Update it to check cashfree when active is cashfree, razorpay when active is razorpay.
- assertEnv(): in OPTIONAL_ENV_NAMES, replace the Razorpay trio with CASHFREE_APP_ID, CASHFREE_SECRET_KEY when active provider is cashfree. Keep the Razorpay names when active is razorpay. Warnings only list names, never values.
- .env.example: add
    # Payment gateway: cashfree (default) or razorpay
    PAYMENT_PROVIDER=cashfree
    # Cashfree PG. Sandbox keys for testing; production keys after Cashfree approves the account.
    CASHFREE_APP_ID=
    CASHFREE_SECRET_KEY=
    CASHFREE_ENV=sandbox
    NEXT_PUBLIC_CASHFREE_MODE=sandbox
  Keep the Razorpay block, commented as "legacy, only used when PAYMENT_PROVIDER=razorpay".

8) Refunds (admin)
- src/app/api/admin/weddings/[id]/refund/route.ts currently only marks the DB. Add: if the wedding's paymentProvider === "cashfree" and body.gateway === true (or a separate checkbox later), call createCashfreeRefund(provider_order_id, { refund_amount: amountPaise/100, refund_id: `rf_${order_id}`.slice(0,40) }). The webhook (REFUND_STATUS_WEBHOOK SUCCESS) then calls refundWedding. Default behaviour (DB-only mark) stays, so UPI refunds done by hand still work.

9) Copy / policy pages (Cashfree reviews the website before going live)
- src/app/privacy/page.tsx: "for example Razorpay order or payment IDs" -> "for example Cashfree order or payment IDs"; "handled by Razorpay" -> "handled by Cashfree Payments"; processors list "Razorpay (payments)" -> "Cashfree Payments (payments)".
- src/app/page.tsx pricing section: "Razorpay or UPI. No monthly fee." -> "Secure online payment (UPI, cards, net banking) or manual UPI. No monthly fee."
- Check src/app/terms/page.tsx, src/app/refunds/page.tsx, /about, /contact and the footer for "Razorpay". Update user-facing text only. Leave docs/ research notes alone, but update the README payment section to describe Cashfree + the webhook URL /api/payments/cashfree/webhook and the env names.

10) Cloudflare Workers constraints
- Use fetch for all Cashfree calls. No Cashfree server SDK.
- node:crypto is OK (nodejs_compat is on). Otherwise Web Crypto.
- Load @cashfreepayments/cashfree-js only in the browser via dynamic import.
- Keep per-request CPU small: one HMAC, one indexed DB lookup, no full-table scans.
- Run `npm run preview` (opennextjs-cloudflare build + preview) once at the end to confirm the build works.

11) Tests
- vitest (existing: src/lib/payments.test.ts): add src/lib/payments/cashfree.test.ts covering:
  - webhook signature: valid base64 HMAC of timestamp+rawBody passes; tampered body, wrong timestamp, wrong secret, or hex-encoded signature fails.
  - paise <-> rupees conversion (99900 -> 999; 99899 -> 998.99).
  - webhook parsing for PAYMENT_SUCCESS_WEBHOOK, REFUND_STATUS_WEBHOOK, unknown type.
  - activePaymentProvider default/invalid handling.
  - paymentStubAllowed respects the active provider.
- Optional sandbox script scripts/cashfree-sandbox.mjs: reads CASHFREE_APP_ID/SECRET from env (never prints them), creates a sandbox order, prints order_id + order_status only. Skip cleanly if keys are missing.
- Run: npm run lint, npm run typecheck, npm test. All must pass.

12) Commit
- Stage ONLY the files for this Cashfree task. Leave the uncommitted Cloudflare/OpenNext files (listed in CONTEXT) unstaged.
- Never stage .env.local, .dev.vars or any secret.
- Commit message: "feat(payments): add Cashfree gateway behind PAYMENT_PROVIDER switch (default cashfree), keep Razorpay + manual UPI"
- Do not push.

DONE WHEN
- Default PAYMENT_PROVIDER=cashfree: editor pay button creates a Cashfree order, opens Cashfree checkout, and on return the status route confirms via GET order (order_status PAID) and publishes. The webhook does the same idempotently.
- Manual UPI + admin approve still work. Referral commission still created via finalizeWeddingPayment.
- PAYMENT_PROVIDER=razorpay restores the old Razorpay popup flow.
- Migration 005 is additive, and no Razorpay columns or data are lost.
- lint, typecheck, tests, and the OpenNext preview build pass.
- Report: files changed, test results, and the exact dashboard setup Abhinav must do (Cashfree: whitelist domain, add webhook endpoint https://<domain>/api/payments/cashfree/webhook with Payment Success + Refund events, version 2026-01-01).

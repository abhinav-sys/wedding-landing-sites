# Referral rules

Price of a site: **₹299** (`sitePricePaise` = 29900, GST included, site stays live for 1 year), unless an admin changes it.

## Who earns

A new customer pays ₹299. If that wedding has a referral code, the owner of the code earns one commission.

The code is chosen in this order:

1. The code typed at checkout
2. The referrer saved when the customer signed up
3. The `kalash_ref` cookie

The cookie is set for **30 days** when someone opens `/?ref=CODE` or `/r/CODE`. It is httpOnly.

## Phases

| Phase | Default amount | When it applies |
| --- | --- | --- |
| 1 | ₹299 | The referrer’s first 10 paid referrals |
| 2 | ₹499 | Every paid referral after those 10 |

Only commissions that are **not reversed** count toward the 10.

**Forced phase.** In Admin → Commission phases, set “Forced global phase” to Phase 1 or Phase 2. Every new commission uses that amount until you clear it. The per-person count is ignored while a force is on.

Amounts, the “first 10” limit, the 7-day window, and the ₹299 price are all editable there. They are stored with the database, not hard-coded at payout time. A commission keeps the amount it was given on the day of the sale.

## Ledger

| Status | Meaning |
| --- | --- |
| pending | Sale just paid. Not withdrawable yet. |
| approved | The refund window has passed and the wedding was not refunded. |
| paid | Included in a payout that admin marked paid. |
| reversed | The wedding was refunded, or the sale was cancelled. |

The window is **7 days** by default (`refundWindowDays`). There is no cron. The app promotes pending rows the next time the referrer dashboard or the admin page is opened after the window.

## Payouts

The referrer enters a UPI ID and requests a payout. That locks their current approved balance. Admin can approve, mark paid, or reject. Reject puts the money back to approved.

## Fraud guards

- A person cannot use their own code (same user id or same email).
- A wedding can have only one commission that is not reversed.
- Paying again with the same Razorpay payment id does nothing the second time.
- A refund sets the commission to reversed and unpublishes the site.
- If a commission was already paid out and the wedding is later refunded, the row is still reversed. The money already sent to UPI is not pulled back automatically. Deduct it from the next payout by hand.

## Discount for the referred customer

Off by default (`discountEnabled` = false). When an admin turns it on, a valid referral reduces the checkout amount by `discountPaise`. The price never goes below ₹1, because Razorpay needs a minimum charge.

## What is not a commission

- Opening a demo site
- Creating an unpaid draft
- A UPI UTR that has not been approved yet
- A self-referral

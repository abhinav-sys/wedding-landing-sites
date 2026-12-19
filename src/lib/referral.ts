/**
 * Referral phase rules (also documented in docs/REFERRALS.md).
 *
 * Default: a referrer's first `phase1SaleLimit` paid referrals (default 10)
 * earn Phase 1 (₹299). Every paid referral after that earns Phase 2 (₹499).
 * Only commissions that are not reversed count toward the limit.
 *
 * An admin can force a global phase. While forced, every new commission uses
 * that phase and the per-referrer count is ignored.
 *
 * The optional referred-customer discount is off unless an admin enables it.
 */

export type ForcedPhase = 1 | 2 | null;

export type ReferralSettings = {
  phase1AmountPaise: number;
  phase2AmountPaise: number;
  phase1SaleLimit: number;
  forcedPhase: ForcedPhase;
  refundWindowDays: number;
  attributionDays: number;
  discountEnabled: boolean;
  discountPaise: number;
  sitePricePaise: number;
};

export const DEFAULT_REFERRAL_SETTINGS: ReferralSettings = {
  phase1AmountPaise: 29900,
  phase2AmountPaise: 49900,
  phase1SaleLimit: 10,
  forcedPhase: null,
  refundWindowDays: 7,
  attributionDays: 30,
  discountEnabled: false,
  discountPaise: 0,
  sitePricePaise: 149900,
};

/** A commission never exceeds this share of what the buyer paid. */
export const COMMISSION_CAP_PERCENT = 20;
/** Sales at or below this have no referral: no commission and no discount. */
export const NO_REFERRAL_UPTO_PAISE = 29900;

export const REFERRAL_COOKIE = "kalash_ref";
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export type CommissionStatus = "pending" | "approved" | "paid" | "reversed";

export type CommissionDraft = {
  referrerUserId: string;
  referredUserId: string;
  weddingId: string;
  paymentId: string;
  amountPaise: number;
  phase: 1 | 2;
  status: "pending";
};

export type CommissionDecision =
  | { ok: true; phase: 1 | 2; amountPaise: number }
  | { ok: false; reason: "no_referrer" | "self" | "duplicate" | "no_sale_amount" };

function positiveInt(value: unknown, fallback: number) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.round(n);
}

function nonNegInt(value: unknown, fallback: number) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n);
}

export function mergeSettings(
  partial: Partial<ReferralSettings> | null | undefined,
): ReferralSettings {
  const base = DEFAULT_REFERRAL_SETTINGS;
  if (!partial) return { ...base };
  const forced = partial.forcedPhase;
  return {
    phase1AmountPaise: positiveInt(partial.phase1AmountPaise, base.phase1AmountPaise),
    phase2AmountPaise: positiveInt(partial.phase2AmountPaise, base.phase2AmountPaise),
    phase1SaleLimit: nonNegInt(partial.phase1SaleLimit, base.phase1SaleLimit),
    forcedPhase: forced === 1 || forced === 2 ? forced : null,
    refundWindowDays: nonNegInt(partial.refundWindowDays, base.refundWindowDays),
    attributionDays: positiveInt(partial.attributionDays, base.attributionDays),
    discountEnabled: Boolean(partial.discountEnabled),
    discountPaise: nonNegInt(partial.discountPaise, 0),
    sitePricePaise: positiveInt(partial.sitePricePaise, base.sitePricePaise),
  };
}

export function normalizeReferralCode(raw: string | null | undefined) {
  return (raw || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isPlausibleCode(code: string) {
  return /^[A-Z0-9]{4,16}$/.test(code);
}

export function phaseForNextSale(
  priorNonReversed: number,
  settings: ReferralSettings,
): 1 | 2 {
  if (settings.forcedPhase === 1 || settings.forcedPhase === 2) {
    return settings.forcedPhase;
  }
  return priorNonReversed < settings.phase1SaleLimit ? 1 : 2;
}

export function commissionPaise(phase: 1 | 2, settings: ReferralSettings) {
  return phase === 1 ? settings.phase1AmountPaise : settings.phase2AmountPaise;
}

/** The phase amount, limited to the cap and rounded down to a whole rupee. */
export function cappedCommissionPaise(amountPaise: number, salePaise: number) {
  if (salePaise <= NO_REFERRAL_UPTO_PAISE) return 0;
  const cap = Math.floor((salePaise * COMMISSION_CAP_PERCENT) / 10000) * 100;
  return Math.max(0, Math.min(amountPaise, cap));
}

export function isSelfReferral(input: {
  payerUserId: string;
  payerEmail: string;
  referrerUserId: string;
  referrerEmail: string;
}) {
  if (input.payerUserId && input.payerUserId === input.referrerUserId) return true;
  const a = input.payerEmail.trim().toLowerCase();
  const b = input.referrerEmail.trim().toLowerCase();
  return Boolean(a) && a === b;
}

export function evaluateCommission(input: {
  settings: ReferralSettings;
  hasReferrer: boolean;
  self: boolean;
  alreadyHasActiveCommission: boolean;
  priorNonReversed: number;
  salePaise: number;
}): CommissionDecision {
  if (!input.hasReferrer) return { ok: false, reason: "no_referrer" };
  if (input.self) return { ok: false, reason: "self" };
  if (input.alreadyHasActiveCommission) return { ok: false, reason: "duplicate" };
  const phase = phaseForNextSale(input.priorNonReversed, input.settings);
  const amountPaise = cappedCommissionPaise(commissionPaise(phase, input.settings), input.salePaise);
  if (!amountPaise) return { ok: false, reason: "no_sale_amount" };
  return { ok: true, phase, amountPaise };
}

export function checkoutAmountPaise(
  settings: ReferralSettings,
  hasValidReferral: boolean,
) {
  const price = settings.sitePricePaise;
  if (!settings.discountEnabled || !hasValidReferral || price <= NO_REFERRAL_UPTO_PAISE) return price;
  const discount = Math.min(Math.max(settings.discountPaise, 0), Math.max(price - 100, 0));
  if (discount <= 0) return price;
  return price - discount;
}

export function pickReferralCode(input: {
  explicitCode?: string | null;
  savedCode?: string | null;
  cookieCode?: string | null;
  payerUserId: string;
  payerEmail: string;
  findReferrer: (code: string) => { id: string; email: string } | null;
}): { code: string; referrerId: string } | null {
  const candidates = [input.explicitCode, input.savedCode, input.cookieCode]
    .map((value) => normalizeReferralCode(value))
    .filter(isPlausibleCode);
  const seen = new Set<string>();
  for (const code of candidates) {
    if (seen.has(code)) continue;
    seen.add(code);
    const referrer = input.findReferrer(code);
    if (!referrer) continue;
    if (
      isSelfReferral({
        payerUserId: input.payerUserId,
        payerEmail: input.payerEmail,
        referrerUserId: referrer.id,
        referrerEmail: referrer.email,
      })
    ) {
      continue;
    }
    return { code, referrerId: referrer.id };
  }
  return null;
}

export function shouldApproveCommission(input: {
  status: string;
  createdAt: string;
  nowMs: number;
  refundWindowDays: number;
  refunded: boolean;
}) {
  if (input.status !== "pending") return false;
  if (input.refunded) return false;
  const created = Date.parse(input.createdAt);
  if (!Number.isFinite(created)) return false;
  const windowMs = input.refundWindowDays * 24 * 60 * 60 * 1000;
  return input.nowMs - created >= windowMs;
}

export function describePhase(settings: ReferralSettings) {
  return `${describeAmounts(settings)}, never more than ${COMMISSION_CAP_PERCENT}% of the sale (none on sales of ₹${NO_REFERRAL_UPTO_PAISE / 100} or less)`;
}

function describeAmounts(settings: ReferralSettings) {
  if (settings.forcedPhase === 1) {
    return `Global Phase 1 — ₹${settings.phase1AmountPaise / 100} on every sale`;
  }
  if (settings.forcedPhase === 2) {
    return `Global Phase 2 — ₹${settings.phase2AmountPaise / 100} on every sale`;
  }
  return `Phase 1 (₹${settings.phase1AmountPaise / 100}) for the first ${settings.phase1SaleLimit} paid referrals, then Phase 2 (₹${settings.phase2AmountPaise / 100})`;
}

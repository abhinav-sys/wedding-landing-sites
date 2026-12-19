import type { CommissionRecord, UserRecord, WeddingRecord } from "@/lib/schema";
import {
  evaluateCommission,
  isSelfReferral,
  shouldApproveCommission,
  type ReferralSettings,
} from "@/lib/referral";

export function activeCommissionForWedding(
  commissions: CommissionRecord[],
  weddingId: string,
) {
  return (
    commissions.find((c) => c.weddingId === weddingId && c.status !== "reversed") ||
    null
  );
}

export function priorNonReversedCount(
  commissions: CommissionRecord[],
  referrerUserId: string,
) {
  return commissions.filter(
    (c) => c.referrerUserId === referrerUserId && c.status !== "reversed",
  ).length;
}

export function buildCommission(input: {
  id: string;
  now: string;
  settings: ReferralSettings;
  wedding: WeddingRecord;
  payer: UserRecord;
  referrer: UserRecord | null;
  commissions: CommissionRecord[];
}): CommissionRecord | null {
  const referrer = input.referrer;
  const decision = evaluateCommission({
    settings: input.settings,
    hasReferrer: Boolean(referrer),
    self: referrer
      ? isSelfReferral({
          payerUserId: input.payer.id,
          payerEmail: input.payer.email,
          referrerUserId: referrer.id,
          referrerEmail: referrer.email,
        })
      : false,
    alreadyHasActiveCommission: Boolean(
      activeCommissionForWedding(input.commissions, input.wedding.id),
    ),
    priorNonReversed: referrer ? priorNonReversedCount(input.commissions, referrer.id) : 0,
    salePaise: input.wedding.amountPaise,
  });
  if (!decision.ok || !referrer) return null;
  return {
    id: input.id,
    referrerUserId: referrer.id,
    referredUserId: input.payer.id,
    weddingId: input.wedding.id,
    paymentId: input.wedding.razorpayPaymentId || "",
    amountPaise: decision.amountPaise,
    phase: decision.phase,
    status: "pending",
    createdAt: input.now,
    approvedAt: "",
    paidAt: "",
    payoutId: "",
    reversalReason: "",
  };
}

export function matureCommissionList(input: {
  commissions: CommissionRecord[];
  weddings: Pick<WeddingRecord, "id" | "refunded">[];
  settings: ReferralSettings;
  nowIso: string;
  nowMs: number;
}) {
  let changed = false;
  const refunded = new Set(
    input.weddings.filter((w) => w.refunded).map((w) => w.id),
  );
  const next = input.commissions.map((commission) => {
    if (commission.status === "reversed" || commission.status === "paid") {
      return commission;
    }
    if (refunded.has(commission.weddingId)) {
      changed = true;
      return {
        ...commission,
        status: "reversed" as const,
        reversalReason: commission.reversalReason || "refund",
      };
    }
    if (
      shouldApproveCommission({
        status: commission.status,
        createdAt: commission.createdAt,
        nowMs: input.nowMs,
        refundWindowDays: input.settings.refundWindowDays,
        refunded: false,
      })
    ) {
      changed = true;
      return {
        ...commission,
        status: "approved" as const,
        approvedAt: commission.approvedAt || input.nowIso,
      };
    }
    return commission;
  });
  return { commissions: next, changed };
}

export function approvedUnlockedPaise(commissions: CommissionRecord[], userId: string) {
  return commissions
    .filter(
      (c) =>
        c.referrerUserId === userId && c.status === "approved" && !c.payoutId,
    )
    .reduce((sum, c) => sum + c.amountPaise, 0);
}

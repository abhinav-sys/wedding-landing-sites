/** Couple's own UPI. This is not the Kalash Razorpay merchant account. */

export const SHAGUN_AMOUNT_CHIPS = [101, 501, 1001, 2100] as const;

const UPI_ID = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,64}$/;

export function isCoupleUpiId(value: string) {
  return UPI_ID.test(value.trim());
}

export function cleanPayeeName(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 80);
}

export function shagunPayUrl(input: {
  upiId: string;
  payeeName: string;
  amountInr?: number | null;
}) {
  const upiId = input.upiId.trim();
  const payeeName = cleanPayeeName(input.payeeName) || "Shagun";
  const params = new URLSearchParams();
  params.set("pa", upiId);
  params.set("pn", payeeName);
  params.set("cu", "INR");
  if (input.amountInr && Number.isFinite(input.amountInr) && input.amountInr > 0) {
    params.set("am", String(Math.round(input.amountInr)));
  }
  return `upi://pay?${params.toString()}`;
}

/** Android UPI intent. Any app that handles scheme=upi can open it. */
export function androidUpiIntent(upiUrl: string) {
  const rest = upiUrl.replace(/^upi:\/\//, "");
  return `intent://${rest}#Intent;scheme=upi;end`;
}

export function visibleBlessings<T extends { hidden?: boolean }>(rows: T[]) {
  return rows.filter((row) => !row.hidden);
}

export function parseAmountChip(raw: string | null | undefined) {
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 100000) return null;
  return n;
}

export function cleanAmountNote(raw: string | undefined) {
  return (raw || "").trim().slice(0, 40);
}

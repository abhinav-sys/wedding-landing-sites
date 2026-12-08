import { listWeddingsForUser } from "@/lib/store";

/** Referral desk is unlocked after the user has at least one paid, non-refunded wedding. */
export async function canUseReferrals(userId: string): Promise<boolean> {
  const weddings = await listWeddingsForUser(userId);
  return weddings.some((w) => w.paymentStatus === "paid" && !w.refunded);
}
import { sendReceiptEmail } from "@/lib/email";
import { appUrl } from "@/lib/http";
import { getUserById, markPaid, type MarkPaidOpts } from "@/lib/store";

export async function finalizeWeddingPayment(id: string, opts: MarkPaidOpts) {
  const result = await markPaid(id, opts);
  if (result?.fresh) {
    const user = await getUserById(result.wedding.userId);
    if (user?.email) {
      await sendReceiptEmail({
        to: user.email,
        couple: `${result.wedding.data.groomName} & ${result.wedding.data.brideName}`,
        slug: result.wedding.slug,
        amountPaise: result.wedding.amountPaise || 149900,
        paymentId: result.wedding.razorpayPaymentId || opts.paymentId || "paid",
        appUrl: appUrl("/").replace(/\/$/, ""),
      });
    }
  }
  return result;
}

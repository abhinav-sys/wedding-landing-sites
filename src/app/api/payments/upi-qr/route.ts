import QRCode from "qrcode";
import { jsonOk } from "@/lib/http";
import { PRICE_INR } from "@/lib/utils";

export async function GET() {
  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "kalash@upi";
  const name = process.env.NEXT_PUBLIC_UPI_NAME || "Kalash Weddings";
  const payUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${PRICE_INR}&cu=INR&tn=${encodeURIComponent("Kalash wedding website")}`;
  const qrDataUrl = await QRCode.toDataURL(payUrl, { margin: 1, width: 280 });
  return jsonOk({ ok: true, upiId, payUrl, qrDataUrl, amountInr: PRICE_INR });
}

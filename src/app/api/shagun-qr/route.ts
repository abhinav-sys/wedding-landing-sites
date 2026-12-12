import QRCode from "qrcode";
import { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isCoupleUpiId, parseAmountChip, shagunPayUrl } from "@/lib/shagun";

export async function GET(req: NextRequest) {
  const limited = await rateLimit(`shagun-qr:${clientIp(req.headers)}`, 60, 60 * 1000);
  if (!limited.ok) return jsonError("Too many QR requests. Please wait a moment.", 429);

  const pa = req.nextUrl.searchParams.get("pa") || "";
  const pn = req.nextUrl.searchParams.get("pn") || "";
  const am = parseAmountChip(req.nextUrl.searchParams.get("am"));
  if (!isCoupleUpiId(pa)) return jsonError("Enter a UPI ID like name@bank", 400);

  const payUrl = shagunPayUrl({ upiId: pa, payeeName: pn, amountInr: am });
  const qrDataUrl = await QRCode.toDataURL(payUrl, { margin: 1, width: 280, errorCorrectionLevel: "M" });
  return jsonOk({ ok: true, payUrl, qrDataUrl, amountInr: am });
}

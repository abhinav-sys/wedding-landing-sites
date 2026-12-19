import { jsonError } from "@/lib/http";

export async function POST() {
  return jsonError("Razorpay is disabled. Please pay via Google Pay / UPI.", 410);
}

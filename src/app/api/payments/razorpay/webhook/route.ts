import { jsonError } from "@/lib/http";

export async function POST() {
  return jsonError("Razorpay webhook is disabled.", 410);
}

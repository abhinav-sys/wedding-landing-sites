import { redirect } from "next/navigation";
import { recordReferralClick } from "@/lib/store";

export default async function ReferralLanding({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  await recordReferralClick(code, `/r/${code}`);
  redirect(`/?ref=${encodeURIComponent(code)}`);
}

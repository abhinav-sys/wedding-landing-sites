import Link from "next/link";
import { redirect } from "next/navigation";
import { ReferralDesk } from "@/components/dashboard/ReferralDesk";
import { getSession } from "@/lib/auth";
import { appUrl } from "@/lib/http";
import { canUseReferrals } from "@/lib/referral-access";
import { referralDashboard } from "@/lib/store";

export default async function ReferralsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/referrals");
  if (!(await canUseReferrals(session.id))) redirect("/dashboard");

  const stats = await referralDashboard(session.id);
  if (!stats) redirect("/dashboard");
  const link = appUrl(`/?ref=${stats.code}`);

  return (
    <>
      <Link href="/dashboard" className="text-sm font-semibold text-kt-maroon">
        ← Overview
      </Link>
      <p className="dash-eyebrow mt-6">Referrals</p>
      <h1 className="dash-h1 mt-1">Share Kalash, earn on each paid site</h1>
      <p className="dash-muted mt-3 max-w-2xl">{stats.phaseDescription}</p>
      <div className="mt-8">
        <ReferralDesk stats={stats} link={link} />
      </div>
    </>
  );
}
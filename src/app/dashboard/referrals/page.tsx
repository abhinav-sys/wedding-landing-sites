import Link from "next/link";
import { redirect } from "next/navigation";
import { ReferralDesk } from "@/components/dashboard/ReferralDesk";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { getSession } from "@/lib/auth";
import { appUrl } from "@/lib/http";
import { referralDashboard } from "@/lib/store";

export default async function ReferralsPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/referrals");
  const stats = await referralDashboard(session.id);
  if (!stats) redirect("/dashboard");
  const link = appUrl(`/?ref=${stats.code}`);

  return (
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-5xl px-5 py-10">
        <Link href="/dashboard" className="text-xs text-gold-soft/70 hover:text-gold">
          ← Your weddings
        </Link>
        <p className="section-label mt-6">Referrals</p>
        <h1 className="font-playfair text-4xl text-ivory">Share Kalash, earn on each paid site</h1>
        <p className="mt-3 max-w-2xl text-sm text-gold-soft/75">{stats.phaseDescription}</p>
        <ReferralDesk stats={stats} link={link} />
      </main>
    </div>
  );
}

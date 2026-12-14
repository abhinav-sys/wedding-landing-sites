import { redirect } from "next/navigation";
import "@/styles/dashboard-console.css";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getSession } from "@/lib/auth";
import { canUseReferrals } from "@/lib/referral-access";
import {
  adminRevenue,
  getReferralSettings,
  listPayments,
  listPayouts,
  listRsvps,
  listUsers,
  listWeddings,
} from "@/lib/store";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "admin") redirect("/dashboard");

  const [users, weddings, payments, revenue, settings, payouts, referralsEligible] =
    await Promise.all([
      listUsers(),
      listWeddings(),
      listPayments(),
      adminRevenue(),
      getReferralSettings(),
      listPayouts(),
      canUseReferrals(session.id),
    ]);

  const rsvpCounts = Object.fromEntries(
    await Promise.all(
      weddings.map(async (w) => [w.id, (await listRsvps(w.id)).length] as const),
    ),
  );

  return (
    <DashboardShell session={session} referralsEligible={referralsEligible}>
      <AdminDashboard
        users={users}
        weddings={weddings}
        payments={payments}
        rsvpCounts={rsvpCounts}
        revenue={revenue}
        settings={settings}
        payouts={payouts}
      />
    </DashboardShell>
  );
}

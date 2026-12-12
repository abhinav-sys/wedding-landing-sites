import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminActions } from "@/components/admin/AdminActions";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { ReferralAdmin } from "@/components/admin/ReferralAdmin";
import { getSession } from "@/lib/auth";
import {
  adminRevenue,
  getReferralSettings,
  listPayouts,
  listRsvps,
  listUsers,
  listWeddings,
} from "@/lib/store";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "admin") redirect("/dashboard");

  const [users, weddings, revenue, settings, payouts] = await Promise.all([
    listUsers(),
    listWeddings(),
    adminRevenue(),
    getReferralSettings(),
    listPayouts(),
  ]);
  const pending = weddings.filter((w) => w.paymentStatus === "upi_pending");

  const rsvpCounts = await Promise.all(
    weddings.map(async (w) => [w.id, (await listRsvps(w.id)).length] as const),
  );
  const rsvpMap = Object.fromEntries(rsvpCounts);

  return (
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <p className="section-label">Owner · Abhinav</p>
        <h1 className="font-playfair text-4xl text-ivory">Admin</h1>
        <p className="mt-2 text-sm text-gold-soft/70">
          {revenue.users} users · {revenue.weddings} weddings · {pending.length} UPI pending · gross ₹
          {Math.round(revenue.grossPaise / 100).toLocaleString("en-IN")} · commissions pending ₹
          {Math.round(revenue.pendingCommissionPaise / 100)} · approved ₹
          {Math.round(revenue.approvedCommissionPaise / 100)} · paid out ₹
          {Math.round(revenue.paidCommissionPaise / 100)}
        </p>

        <div className="mt-8">
          <ReferralAdmin settings={settings} payouts={payouts} users={users} />
        </div>

        <section className="panel mt-8 p-5">
          <h2 className="font-display text-xs uppercase tracking-[0.25em] text-gold">
            UPI approvals
          </h2>
          {pending.length === 0 ? (
            <p className="mt-3 text-sm text-gold-soft/60">No pending UTR submissions.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {pending.map((w) => (
                <li
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-gold/15 px-3 py-3"
                >
                  <div>
                    <p className="text-ivory">
                      {w.data.groomName} & {w.data.brideName}
                    </p>
                    <p className="text-xs text-gold-soft/70">
                      UTR: {w.utr || "—"} · /w/{w.slug}
                    </p>
                  </div>
                  <AdminActions weddingId={w.id} mode="approve-upi" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel mt-8 overflow-x-auto p-5">
          <h2 className="font-display text-xs uppercase tracking-[0.25em] text-gold">
            All weddings
          </h2>
          <table className="mt-4 min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-gold/80">
              <tr>
                <th className="py-2 pr-3">Couple</th>
                <th className="py-2 pr-3">Slug</th>
                <th className="py-2 pr-3">Pay</th>
                <th className="py-2 pr-3">RSVPs</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {weddings.map((w) => (
                <tr key={w.id} className="border-t border-gold/10 text-ivory/90">
                  <td className="py-3 pr-3">
                    {w.data.groomName} & {w.data.brideName}
                  </td>
                  <td className="py-3 pr-3">
                    <Link href={`/w/${w.slug}`} className="text-gold-soft hover:text-gold">
                      /w/{w.slug}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">{w.paymentStatus}</td>
                  <td className="py-3 pr-3">{rsvpMap[w.id] || 0}</td>
                  <td className="py-3">
                    <AdminActions weddingId={w.id} mode="manage" published={w.published} paid={w.paymentStatus === "paid"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel mt-8 p-5">
          <h2 className="font-display text-xs uppercase tracking-[0.25em] text-gold">Users</h2>
          <ul className="mt-3 space-y-2 text-sm text-ivory/85">
            {users.map((u) => (
              <li key={u.id}>
                {u.email} · {u.role} · {u.name || "—"} · code {u.referralCode || "—"} · referred{" "}
                {u.referredByUserId || "—"}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

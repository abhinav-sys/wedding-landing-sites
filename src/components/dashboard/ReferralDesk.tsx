"use client";

import { FormEvent, useState } from "react";
import type { ReferralDashboard } from "@/lib/store";

function rupees(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export function ReferralDesk({ stats, link }: { stats: ReferralDashboard; link: string }) {
  const [upi, setUpi] = useState(stats.upiId);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const shareText = `I'm using Kalash for a wedding website — ₹999, with RSVP and WhatsApp sharing. Use my link: ${link}`;

  async function requestPayout(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/referral/payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiId: upi }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not request payout");
      setMessage(`Payout requested for ${rupees(data.payout.amountPaise)}. Abhinav will approve it.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not request payout");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <section className="dash-card p-5">
        <p className="dash-eyebrow !text-[10px]">Your code</p>
        <p className="mt-2 font-mono text-3xl text-kt-maroon-deep">{stats.code}</p>
        <p className="mt-2 break-all text-sm text-kt-muted">{link}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="dash-btn-ghost !min-h-9 !text-xs"
            onClick={() => void navigator.clipboard.writeText(link)}
          >
            Copy link
          </button>
          <a
            className="dash-btn-gold !min-h-9 !text-xs"
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
          >
            Share on WhatsApp
          </a>
        </div>
        <p className="mt-3 text-xs text-kt-muted">
          Next sale for you: Phase {stats.nextPhase} · {rupees(stats.nextAmountPaise)}. The link sets a 30-day cookie.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-4">
        {[
          ["Clicks", String(stats.clicks)],
          ["Signups", String(stats.signups)],
          ["Paid sales", String(stats.paidSales)],
          ["Ready to withdraw", rupees(stats.approvedPaise)],
        ].map(([label, value]) => (
          <div key={label} className="dash-card p-4">
            <p className="dash-eyebrow !text-[10px]">{label}</p>
            <p className="dash-kpi mt-2 !text-3xl">{value}</p>
          </div>
        ))}
      </section>

      <section className="dash-card p-5">
        <h2 className="dash-eyebrow">Earnings</h2>
        <p className="mt-2 text-sm text-kt-muted">
          Pending {rupees(stats.pendingPaise)} · approved {rupees(stats.approvedPaise)} · paid out{" "}
          {rupees(stats.paidOutPaise)}. Pending becomes approved after the refund window (
          {stats.settings.refundWindowDays} days).
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-kt-ink">
            <thead className="text-xs font-kt-label uppercase tracking-wide text-kt-gold-text">
              <tr>
                <th className="py-2 pr-3">When</th>
                <th className="py-2 pr-3">Phase</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.ledger.length === 0 && (
                <tr>
                  <td className="py-3 text-kt-muted" colSpan={4}>
                    No paid referrals yet.
                  </td>
                </tr>
              )}
              {stats.ledger.map((row) => (
                <tr key={row.id} className="border-t border-kt-gold/15">
                  <td className="py-2 pr-3">{row.createdAt.slice(0, 10)}</td>
                  <td className="py-2 pr-3">Phase {row.phase}</td>
                  <td className="py-2 pr-3">{rupees(row.amountPaise)}</td>
                  <td className="py-2">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dash-card p-5">
        <h2 className="dash-eyebrow">Payout</h2>
        <form onSubmit={requestPayout} className="mt-4 flex flex-wrap gap-2">
          <input
            className="dash-input min-w-[220px] flex-1 !text-sm"
            value={upi}
            onChange={(e) => setUpi(e.target.value)}
            placeholder="yourname@upi"
          />
          <button className="dash-btn-gold" disabled={busy} type="submit">
            {busy ? "Sending…" : "Request payout"}
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-kt-muted">{message}</p>}
        <ul className="mt-4 space-y-2 text-sm text-kt-ink">
          {stats.payouts.map((payout) => (
            <li key={payout.id}>
              {payout.createdAt.slice(0, 10)} · {rupees(payout.amountPaise)} · {payout.upiId} · {payout.status}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

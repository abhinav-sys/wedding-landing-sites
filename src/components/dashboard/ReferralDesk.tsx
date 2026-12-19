"use client";

import { FormEvent, useState } from "react";
import { Check, Copy, IndianRupee, MousePointerClick, Share2, UserPlus, Users } from "lucide-react";
import { Badge, Button, Card, Input, Stat, Toast } from "@/components/ui";
import type { ReferralDashboard } from "@/lib/store";
import { COMMISSION_CAP_PERCENT, NO_REFERRAL_UPTO_PAISE } from "@/lib/referral";
import { STARTING_PRICE_INR } from "@/lib/utils";

function rupees(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export function ReferralDesk({ stats, link }: { stats: ReferralDashboard; link: string }) {
  const [upi, setUpi] = useState(stats.upiId);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const shareText = `I'm using Kalash for a wedding website — from ₹${STARTING_PRICE_INR} (GST included), with RSVP and WhatsApp sharing. Use my link: ${link}`;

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
    <div className="space-y-6">
      <Card variant="default" padding="lg">
        <p className="product-eyebrow">Your referral code</p>
        <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[var(--p-ink)] sm:text-3xl">
          {stats.code}
        </p>
        <p className="mt-2 break-all rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--p-ink-secondary)]">
          {link}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              void navigator.clipboard.writeText(link);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            {copied ? "Copied" : "Copy link"}
          </Button>
          <Button
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            external
            variant="primary"
            size="sm"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden />
            Share on WhatsApp
          </Button>
        </div>
        <p className="mt-3 text-xs text-[var(--p-muted)]">
          Next sale for you: Phase {stats.nextPhase} · up to {rupees(stats.nextAmountPaise)}, never more than {COMMISSION_CAP_PERCENT}% of what the buyer pays. Sales of ₹{NO_REFERRAL_UPTO_PAISE / 100} or less earn nothing. The link sets a 30-day cookie.
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat label="Clicks" value={stats.clicks} icon={<MousePointerClick className="h-4 w-4" />} />
        <Stat label="Signups" value={stats.signups} icon={<UserPlus className="h-4 w-4" />} />
        <Stat label="Paid sales" value={stats.paidSales} icon={<Users className="h-4 w-4" />} />
        <Stat label="Ready to withdraw" value={rupees(stats.approvedPaise)} icon={<IndianRupee className="h-4 w-4" />} />
      </div>

      <Card variant="default" padding="lg">
        <h2 className="text-base font-semibold text-[var(--p-ink)]">Earnings ledger</h2>
        <p className="mt-1 text-sm text-[var(--p-muted)]">
          Pending {rupees(stats.pendingPaise)} · Approved {rupees(stats.approvedPaise)} · Paid out{" "}
          {rupees(stats.paidOutPaise)}. Pending becomes approved after the {stats.settings.refundWindowDays}-day refund window.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--p-ink)]">
            <thead className="border-b border-[var(--p-border)] text-xs font-semibold uppercase tracking-wider text-[var(--p-muted)]">
              <tr>
                <th className="py-2.5 pr-4">When</th>
                <th className="py-2.5 pr-4">Phase</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--p-border)]">
              {stats.ledger.length === 0 && (
                <tr>
                  <td className="py-4 text-[var(--p-muted)]" colSpan={4}>
                    No paid referrals yet.
                  </td>
                </tr>
              )}
              {stats.ledger.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 pr-4">{row.createdAt.slice(0, 10)}</td>
                  <td className="py-2.5 pr-4">Phase {row.phase}</td>
                  <td className="py-2.5 pr-4 font-medium">{rupees(row.amountPaise)}</td>
                  <td className="py-2.5">
                    <Badge tone={row.status === "approved" || row.status === "paid" ? "success" : "neutral"}>
                      {row.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card variant="default" padding="lg">
        <h2 className="text-base font-semibold text-[var(--p-ink)]">Request payout</h2>
        <form onSubmit={requestPayout} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              label="Your UPI ID"
              value={upi}
              onChange={(e) => setUpi(e.target.value)}
              placeholder="yourname@upi"
            />
          </div>
          <Button variant="primary" size="md" loading={busy} type="submit">
            {busy ? "Sending…" : "Request payout"}
          </Button>
        </form>
        {message && (
          <div className="mt-4">
            <Toast tone="info" message={message} />
          </div>
        )}
        {stats.payouts.length > 0 && (
          <ul className="mt-4 divide-y divide-[var(--p-border)] text-sm text-[var(--p-ink)]">
            {stats.payouts.map((payout) => (
              <li key={payout.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>
                  {payout.createdAt.slice(0, 10)} · {rupees(payout.amountPaise)} ·{" "}
                  <span className="font-mono text-xs text-[var(--p-muted)]">{payout.upiId}</span>
                </span>
                <Badge tone="neutral">{payout.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

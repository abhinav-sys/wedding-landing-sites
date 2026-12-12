"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PayoutRecord, UserRecord } from "@/lib/schema";
import type { ReferralSettings } from "@/lib/referral";

function rupees(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export function ReferralAdmin({
  settings,
  payouts,
  users,
}: {
  settings: ReferralSettings;
  payouts: PayoutRecord[];
  users: UserRecord[];
}) {
  const router = useRouter();
  const [form, setForm] = useState(settings);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const nameById = new Map(users.map((user) => [user.id, user.email]));

  async function save() {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/admin/referral-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        forcedPhase: form.forcedPhase,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error || "Could not save");
      return;
    }
    setForm(data.settings);
    setMessage("Phase settings saved.");
    router.refresh();
  }

  async function act(id: string, status: "approved" | "paid" | "rejected") {
    setBusy(true);
    const res = await fetch(`/api/admin/payouts/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json();
      setMessage(data.error || "Payout update failed");
      return;
    }
    setMessage(`Payout ${status}.`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {message && <p className="text-sm text-gold-soft">{message}</p>}
      <section className="panel p-5">
        <h2 className="font-display text-xs uppercase tracking-[0.25em] text-gold">
          Commission phases
        </h2>
        <p className="mt-2 text-sm text-gold-soft/70">
          Default: Phase 1 for a referrer&apos;s first N paid sales, then Phase 2. Set forced phase to 1 or 2 to override everyone. Leave forced phase empty to use the count rule. Discount stays off until you enable it.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-gold-soft">
            Phase 1 rupees
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.phase1AmountPaise / 100}
              onChange={(e) =>
                setForm({ ...form, phase1AmountPaise: Math.round(Number(e.target.value) * 100) })
              }
            />
          </label>
          <label className="text-xs text-gold-soft">
            Phase 2 rupees
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.phase2AmountPaise / 100}
              onChange={(e) =>
                setForm({ ...form, phase2AmountPaise: Math.round(Number(e.target.value) * 100) })
              }
            />
          </label>
          <label className="text-xs text-gold-soft">
            Sales at Phase 1 before Phase 2
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.phase1SaleLimit}
              onChange={(e) => setForm({ ...form, phase1SaleLimit: Number(e.target.value) })}
            />
          </label>
          <label className="text-xs text-gold-soft">
            Forced global phase
            <select
              className="mt-1 w-full border border-gold/25 bg-forest-deep px-3 py-2 text-ivory"
              value={form.forcedPhase ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  forcedPhase: e.target.value === "" ? null : (Number(e.target.value) as 1 | 2),
                })
              }
            >
              <option value="">Use the per-referrer count</option>
              <option value="1">Force Phase 1</option>
              <option value="2">Force Phase 2</option>
            </select>
          </label>
          <label className="text-xs text-gold-soft">
            Refund window (days)
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.refundWindowDays}
              onChange={(e) => setForm({ ...form, refundWindowDays: Number(e.target.value) })}
            />
          </label>
          <label className="text-xs text-gold-soft">
            Site price rupees
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.sitePricePaise / 100}
              onChange={(e) =>
                setForm({ ...form, sitePricePaise: Math.round(Number(e.target.value) * 100) })
              }
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gold-soft">
            <input
              type="checkbox"
              checked={form.discountEnabled}
              onChange={(e) => setForm({ ...form, discountEnabled: e.target.checked })}
            />
            Referred-customer discount (off by default)
          </label>
          <label className="text-xs text-gold-soft">
            Discount rupees
            <input
              className="mt-1 w-full border border-gold/25 bg-transparent px-3 py-2 text-ivory"
              type="number"
              value={form.discountPaise / 100}
              onChange={(e) =>
                setForm({ ...form, discountPaise: Math.round(Number(e.target.value) * 100) })
              }
            />
          </label>
        </div>
        <button type="button" className="btn-gold mt-4" disabled={busy} onClick={() => void save()}>
          Save phase settings
        </button>
      </section>

      <section className="panel p-5">
        <h2 className="font-display text-xs uppercase tracking-[0.25em] text-gold">Payout queue</h2>
        {payouts.length === 0 ? (
          <p className="mt-3 text-sm text-gold-soft/60">No payout requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {payouts.map((payout) => (
              <li key={payout.id} className="border border-gold/15 px-3 py-3 text-sm text-ivory">
                <p>
                  {nameById.get(payout.userId) || payout.userId} · {rupees(payout.amountPaise)} · {payout.upiId} · {payout.status}
                </p>
                {payout.status !== "paid" && payout.status !== "rejected" && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => void act(payout.id, "approved")}>
                      Approve
                    </button>
                    <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => void act(payout.id, "paid")}>
                      Mark paid
                    </button>
                    <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => void act(payout.id, "rejected")}>
                      Reject
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

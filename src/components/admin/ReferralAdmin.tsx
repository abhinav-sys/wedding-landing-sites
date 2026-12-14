"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Button, Card, Input, Select, Toast } from "@/components/ui";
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
    <div className="space-y-6">
      {message && <Toast tone="info" message={message} onDismiss={() => setMessage("")} />}

      <Card variant="default" padding="lg">
        <h2 className="text-lg font-semibold text-[var(--p-ink)]">Commission phases</h2>
        <p className="mt-1 text-xs text-[var(--p-muted)]">
          Default: Phase 1 for a referrer&apos;s first N paid sales, then Phase 2. Set forced phase to 1 or 2 to override everyone.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Phase 1 rupees"
            type="number"
            value={form.phase1AmountPaise / 100}
            onChange={(e) =>
              setForm({ ...form, phase1AmountPaise: Math.round(Number(e.target.value) * 100) })
            }
          />
          <Input
            label="Phase 2 rupees"
            type="number"
            value={form.phase2AmountPaise / 100}
            onChange={(e) =>
              setForm({ ...form, phase2AmountPaise: Math.round(Number(e.target.value) * 100) })
            }
          />
          <Input
            label="Sales at Phase 1 before Phase 2"
            type="number"
            value={form.phase1SaleLimit}
            onChange={(e) => setForm({ ...form, phase1SaleLimit: Number(e.target.value) })}
          />
          <Select
            label="Forced global phase"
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
          </Select>
          <Input
            label="Refund window (days)"
            type="number"
            value={form.refundWindowDays}
            onChange={(e) => setForm({ ...form, refundWindowDays: Number(e.target.value) })}
          />
          <Input
            label="Site price rupees"
            type="number"
            value={form.sitePricePaise / 100}
            onChange={(e) =>
              setForm({ ...form, sitePricePaise: Math.round(Number(e.target.value) * 100) })
            }
          />
          <label className="flex items-center gap-2 text-sm text-[var(--p-ink)]">
            <input
              type="checkbox"
              checked={form.discountEnabled}
              onChange={(e) => setForm({ ...form, discountEnabled: e.target.checked })}
            />
            Referred-customer discount (off by default)
          </label>
          <Input
            label="Discount rupees"
            type="number"
            value={form.discountPaise / 100}
            onChange={(e) =>
              setForm({ ...form, discountPaise: Math.round(Number(e.target.value) * 100) })
            }
          />
        </div>
        <Button type="button" variant="primary" size="md" className="mt-4" disabled={busy} onClick={() => void save()}>
          Save phase settings
        </Button>
      </Card>

      <Card variant="default" padding="lg">
        <h2 className="text-lg font-semibold text-[var(--p-ink)]">Payout queue</h2>
        {payouts.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--p-muted)]">No payout requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {payouts.map((payout) => (
              <li
                key={payout.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[var(--p-ink)]">
                    {nameById.get(payout.userId) || payout.userId} · {rupees(payout.amountPaise)}
                  </p>
                  <p className="text-xs text-[var(--p-muted)]">UPI: {payout.upiId}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={payout.status === "paid" ? "success" : payout.status === "rejected" ? "danger" : "gold"}>
                    {payout.status}
                  </Badge>
                  {payout.status !== "paid" && payout.status !== "rejected" && (
                    <>
                      <Button type="button" variant="secondary" size="sm" onClick={() => void act(payout.id, "approved")}>
                        Approve
                      </Button>
                      <Button type="button" variant="primary" size="sm" onClick={() => void act(payout.id, "paid")}>
                        Mark paid
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => void act(payout.id, "rejected")}>
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRecord, WeddingRecord } from "@/lib/schema";
import { LogoutButton } from "@/components/dashboard/LogoutButton";

type PaymentRow = {
  weddingId: string;
  slug: string;
  couple: string;
  plan: string;
  paymentStatus: string;
  utr: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  published: boolean;
  updatedAt: string;
};

type Props = {
  users: UserRecord[];
  weddings: WeddingRecord[];
  payments: PaymentRow[];
  stats: {
    users: number;
    weddings: number;
    paid: number;
    upiPending: number;
    published: number;
  };
};

export function AdminPanel({ users, weddings, payments, stats }: Props) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function act(id: string, action: "approve-upi" | "mark-paid" | "unpublish") {
    setBusyId(id + action);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/weddings/${id}/${action}`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setMessage(`${action} OK for ${id}`);
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="kalash-shell min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <div>
          <p className="brand-mark text-xs">Kalash Admin</p>
          <h1 className="font-playfair text-3xl text-ivory">Abhinav console</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard" className="btn-ghost !px-3 !py-2 text-xs">
            Dashboard
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-5 pb-20 sm:px-8">
        {message && (
          <p className="border border-gold/25 bg-gold/10 px-4 py-3 text-sm text-gold-soft">
            {message}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-5">
          {(
            [
              ["Users", stats.users],
              ["Weddings", stats.weddings],
              ["Paid", stats.paid],
              ["UPI pending", stats.upiPending],
              ["Published", stats.published],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="panel p-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
                {label}
              </p>
              <p className="mt-2 font-playfair text-3xl text-ivory">{value}</p>
            </div>
          ))}
        </section>

        <section>
          <p className="section-label">Payments</p>
          <div className="mt-4 overflow-x-auto panel">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-gold/20 text-xs uppercase tracking-[0.12em] text-gold">
                <tr>
                  <th className="px-3 py-3">Couple</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">UTR</th>
                  <th className="px-3 py-3">Plan</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.weddingId} className="border-t border-gold/10">
                    <td className="px-3 py-3 text-ivory">
                      <div>{p.couple}</div>
                      <Link
                        href={`/w/${p.slug}`}
                        className="text-xs text-gold hover:underline"
                      >
                        /w/{p.slug}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-gold-soft/80">
                      {p.paymentStatus}
                      {p.published ? " · live" : ""}
                    </td>
                    <td className="px-3 py-3 text-xs text-gold-soft/70">
                      {p.utr || "—"}
                    </td>
                    <td className="px-3 py-3 text-gold-soft/80">{p.plan}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-ghost !px-2 !py-1 text-[10px]"
                          disabled={busyId === p.weddingId + "approve-upi"}
                          onClick={() => act(p.weddingId, "approve-upi")}
                        >
                          Approve UPI
                        </button>
                        <button
                          type="button"
                          className="btn-ghost !px-2 !py-1 text-[10px]"
                          disabled={busyId === p.weddingId + "mark-paid"}
                          onClick={() => act(p.weddingId, "mark-paid")}
                        >
                          Mark paid
                        </button>
                        <button
                          type="button"
                          className="btn-ghost !px-2 !py-1 text-[10px]"
                          disabled={busyId === p.weddingId + "unpublish"}
                          onClick={() => act(p.weddingId, "unpublish")}
                        >
                          Unpublish
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="section-label">Users</p>
            <ul className="mt-4 space-y-2">
              {users.map((u) => (
                <li key={u.id} className="panel px-4 py-3 text-sm">
                  <span className="text-ivory">{u.email}</span>
                  <span className="ml-2 text-xs text-gold-soft/60">
                    {u.role} · {u.name || "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="section-label">Weddings</p>
            <ul className="mt-4 space-y-2">
              {weddings.map((w) => (
                <li key={w.id} className="panel px-4 py-3 text-sm">
                  <Link
                    href={`/dashboard/${w.id}`}
                    className="text-ivory hover:text-gold"
                  >
                    {w.data.groomName} & {w.data.brideName}
                  </Link>
                  <span className="ml-2 text-xs text-gold-soft/60">
                    {w.templateId} · {w.paymentStatus}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

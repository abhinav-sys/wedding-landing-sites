"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  IndianRupee,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import { ReferralAdmin } from "@/components/admin/ReferralAdmin";
import { TemplateCatalogAdmin } from "@/components/admin/TemplateCatalogAdmin";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Stat,
  Tabs,
  Textarea,
  Toast,
} from "@/components/ui";
import type { ReferralSettings } from "@/lib/referral";
import type {
  FollowupStatus,
  PaymentLedgerRecord,
  PayoutRecord,
  TemplateId,
  UserRecord,
  WeddingRecord,
} from "@/lib/schema";
import { coupleDisplayName, whatsappLink } from "@/lib/utils";
import type { RevenueStats } from "@/lib/store";

type Props = {
  users: UserRecord[];
  weddings: WeddingRecord[];
  payments: PaymentLedgerRecord[];
  rsvpCounts: Record<string, number>;
  revenue: RevenueStats;
  settings: ReferralSettings;
  payouts: PayoutRecord[];
};

const FOLLOWUP_LABELS: Record<FollowupStatus, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  paid: "Paid",
  not_interested: "Not interested",
};

function followupTone(status: FollowupStatus) {
  if (status === "paid") return "success";
  if (status === "interested") return "gold";
  if (status === "contacted") return "accent";
  return "neutral";
}

function formatDateTime(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatInr(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

function isRecentLogin(iso?: string, days = 7) {
  if (!iso) return false;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return false;
  return Date.now() - ms <= days * 24 * 60 * 60 * 1000;
}

export function AdminDashboard({
  users,
  weddings,
  payments,
  rsvpCounts,
  revenue,
  settings,
  payouts,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("customers");
  const [filter, setFilter] = useState<"all" | "active" | "followup" | "upi_pending" | "paid">("all");
  const [query, setQuery] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  // Follow-up modal state
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editPhone, setEditPhone] = useState("");
  const [editFollowupStatus, setEditFollowupStatus] = useState<FollowupStatus>("new");
  const [editFollowupNote, setEditFollowupNote] = useState("");
  const [editNextFollowup, setEditNextFollowup] = useState("");

  // Grant Access modal state
  const [grantWedding, setGrantWedding] = useState<WeddingRecord | null>(null);
  const [grantUtr, setGrantUtr] = useState("");
  const [grantAmountInr, setGrantAmountInr] = useState("");

  // Create Invite for Customer modal state
  const [createForUser, setCreateForUser] = useState<UserRecord | null>(null);
  const [createGroom, setCreateGroom] = useState("");
  const [createBride, setCreateBride] = useState("");
  const [createTemplateId, setCreateTemplateId] = useState<TemplateId>("royal-temple");

  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const weddingById = useMemo(() => new Map(weddings.map((w) => [w.id, w])), [weddings]);
  const weddingsByUserId = useMemo(() => {
    const map = new Map<string, WeddingRecord[]>();
    for (const w of weddings) {
      const list = map.get(w.userId) || [];
      list.push(w);
      map.set(w.userId, list);
    }
    return map;
  }, [weddings]);

  const pendingUpiWeddings = useMemo(
    () => weddings.filter((w) => w.paymentStatus === "upi_pending"),
    [weddings],
  );

  const activeSigninsCount = useMemo(
    () => users.filter((u) => Boolean(u.lastLoginAt)).length,
    [users],
  );
  const recentSigninsCount = useMemo(
    () => users.filter((u) => isRecentLogin(u.lastLoginAt, 7)).length,
    [users],
  );
  const paidWeddingsCount = useMemo(
    () => weddings.filter((w) => w.paymentStatus === "paid" && !w.refunded).length,
    [weddings],
  );
  const needsFollowupCount = useMemo(
    () =>
      users.filter((u) => {
        if (u.role === "admin") return false;
        const uw = weddingsByUserId.get(u.id) || [];
        const hasPaid = uw.some((w) => w.paymentStatus === "paid" && !w.refunded);
        return !hasPaid && u.followupStatus !== "not_interested";
      }).length,
    [users, weddingsByUserId],
  );

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .slice()
      .sort((a, b) => {
        const aTime = Date.parse(a.lastLoginAt || a.createdAt) || 0;
        const bTime = Date.parse(b.lastLoginAt || b.createdAt) || 0;
        return bTime - aTime;
      })
      .filter((u) => {
        const uw = weddingsByUserId.get(u.id) || [];
        const hasPaid = uw.some((w) => w.paymentStatus === "paid" && !w.refunded);
        const hasPendingUpi = uw.some((w) => w.paymentStatus === "upi_pending");

        if (filter === "active" && !u.lastLoginAt) return false;
        if (filter === "followup" && (hasPaid || u.followupStatus === "not_interested")) return false;
        if (filter === "upi_pending" && !hasPendingUpi) return false;
        if (filter === "paid" && !hasPaid) return false;

        if (!q) return true;
        const weddingText = uw
          .map((w) => `${w.slug} ${w.data.groomName} ${w.data.brideName} ${w.utr}`.toLowerCase())
          .join(" ");
        return (
          u.email.toLowerCase().includes(q) ||
          (u.name || "").toLowerCase().includes(q) ||
          (u.phone || "").toLowerCase().includes(q) ||
          (u.followupNote || "").toLowerCase().includes(q) ||
          weddingText.includes(q)
        );
      });
  }, [users, weddingsByUserId, filter, query]);

  async function callWeddingAction(
    weddingId: string,
    action: "approve-upi" | "mark-paid" | "unpublish" | "publish" | "refund",
    body?: Record<string, unknown>,
  ) {
    setBusyKey(`${weddingId}:${action}`);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/weddings/${weddingId}/${action}`, {
        method: "POST",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setToast({
        tone: "success",
        text:
          action === "approve-upi"
            ? "UPI payment approved and wedding site published."
            : action === "mark-paid"
              ? "Access granted — site is now paid & live."
              : action === "unpublish"
                ? "Site unpublished."
                : action === "publish"
                  ? "Site published."
                  : "Payment marked as refunded and site unpublished.",
      });
      router.refresh();
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not complete action",
      });
    } finally {
      setBusyKey(null);
    }
  }

  function openFollowupModal(u: UserRecord) {
    setEditingUser(u);
    setEditPhone(u.phone || "");
    setEditFollowupStatus(u.followupStatus || "new");
    setEditFollowupNote(u.followupNote || "");
    setEditNextFollowup(u.nextFollowupAt ? u.nextFollowupAt.slice(0, 10) : "");
  }

  async function saveFollowup() {
    if (!editingUser) return;
    setBusyKey(`user:${editingUser.id}`);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: editPhone,
          followupStatus: editFollowupStatus,
          followupNote: editFollowupNote,
          nextFollowupAt: editNextFollowup ? new Date(editNextFollowup).toISOString() : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save follow-up");
      setToast({ tone: "success", text: `Saved follow-up for ${editingUser.email}` });
      setEditingUser(null);
      router.refresh();
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not save follow-up",
      });
    } finally {
      setBusyKey(null);
    }
  }

  function openGrantModal(w: WeddingRecord) {
    setGrantWedding(w);
    setGrantUtr(w.utr || "");
    setGrantAmountInr(w.amountPaise ? String(Math.round(w.amountPaise / 100)) : "");
  }

  async function confirmGrantAccess() {
    if (!grantWedding) return;
    // Blank means "the template's own price", worked out on the server.
    const rupees = Number(grantAmountInr) || 0;
    await callWeddingAction(grantWedding.id, "mark-paid", {
      utr: grantUtr.trim(),
      amountPaise: Math.max(0, Math.round(rupees * 100)),
      method: grantUtr.trim() ? "upi" : "manual",
    });
    setGrantWedding(null);
  }

  function openCreateInviteModal(u: UserRecord) {
    setCreateForUser(u);
    setCreateGroom(u.name || "");
    setCreateBride("");
    setCreateTemplateId("royal-temple");
  }

  async function confirmCreateInvite() {
    if (!createForUser || !createGroom.trim() || !createBride.trim()) return;
    setBusyKey(`create:${createForUser.id}`);
    setToast(null);
    try {
      const res = await fetch("/api/admin/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: createForUser.id,
          groomName: createGroom.trim(),
          brideName: createBride.trim(),
          templateId: createTemplateId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create invite");
      setCreateForUser(null);
      router.push(`/dashboard/${data.wedding.id}`);
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not create invite",
      });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="product-eyebrow">Manual Operations &amp; CRM</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[var(--p-muted)]">
            Track active customer sign-ins, plan follow-ups, verify Google Pay / UPI payments, and grant access.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button href="/dashboard" variant="secondary" size="sm">
            My Dashboard
          </Button>
        </div>
      </div>

      {toast && (
        <Toast tone={toast.tone} message={toast.text} onDismiss={() => setToast(null)} />
      )}

      {/* Top KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Active Sign-ins"
          value={activeSigninsCount}
          hint={`${recentSigninsCount} active in last 7 days · ${users.length} total`}
          icon={<UserCheck className="h-4 w-4" aria-hidden />}
        />
        <Stat
          label="Needs Follow-up"
          value={needsFollowupCount}
          hint="Signed in, not yet paid"
          icon={<Users className="h-4 w-4" aria-hidden />}
        />
        <Stat
          label="Pending UPI Approvals"
          value={pendingUpiWeddings.length}
          hint="Submitted UTR waiting review"
          icon={<Clock className="h-4 w-4" aria-hidden />}
        />
        <Stat
          label="Accepted Payments"
          value={formatInr(revenue.grossPaise)}
          hint={`${paidWeddingsCount} paid & live weddings`}
          icon={<IndianRupee className="h-4 w-4" aria-hidden />}
        />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: "customers", label: "Customers & Follow-ups", count: users.length },
          { id: "upi", label: "Pending UPI", count: pendingUpiWeddings.length },
          { id: "payments", label: "Accepted Payments", count: payments.length },
          { id: "referrals", label: "Referrals & Payouts", count: payouts.length },
          { id: "templates", label: "Templates & Pricing" },
        ]}
      />

      {/* TAB 1: Customers & Follow-ups */}
      {tab === "customers" && (
        <div className="space-y-4">
          <Card variant="default" padding="md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[240px] flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--p-muted)]"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search email, name, phone, slug, UTR…"
                  className="w-full rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] py-2 pl-9 pr-3 text-sm text-[var(--p-ink)] placeholder:text-[var(--p-muted)] focus:border-[var(--p-accent)] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "All"],
                    ["active", "Active Sign-ins"],
                    ["followup", "Needs Follow-up"],
                    ["upi_pending", "UPI Pending"],
                    ["paid", "Paid & Live"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      filter === key
                        ? "bg-[var(--p-accent)] text-white"
                        : "border border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-ink-secondary)] hover:bg-[var(--p-surface-subtle)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {filteredUsers.length === 0 ? (
            <EmptyState
              title="No matching customers"
              description="Try clearing the search query or switching the filter above."
            />
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const userWeddings = weddingsByUserId.get(u.id) || [];
                const waText = `Hi${u.name ? ` ${u.name}` : ""}! Thanks for trying Kalash for your wedding invitation. Need any help customizing or publishing your site? Reply here anytime.`;
                const waUrl = u.phone ? whatsappLink(u.phone, waText) : "";

                return (
                  <Card key={u.id} variant="default" padding="md">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-base font-semibold text-[var(--p-ink)]">
                            {u.name || u.email}
                          </p>
                          <Badge tone={followupTone(u.followupStatus || "new")}>
                            {FOLLOWUP_LABELS[u.followupStatus || "new"]}
                          </Badge>
                          {u.role === "admin" && <Badge tone="accent">Admin</Badge>}
                          {isRecentLogin(u.lastLoginAt, 1) && (
                            <Badge tone="success">Active today</Badge>
                          )}
                        </div>
                        <p className="text-xs text-[var(--p-muted)]">
                          {u.email}
                          {u.phone ? ` · ${u.phone}` : ""} · Sign-ins:{" "}
                          <span className="font-medium text-[var(--p-ink)]">
                            {u.loginCount ?? 0}
                          </span>{" "}
                          · Last active:{" "}
                          <span className="font-medium text-[var(--p-ink)]">
                            {formatDateTime(u.lastLoginAt || u.createdAt)}
                          </span>
                        </p>
                        {(u.followupNote || u.nextFollowupAt) && (
                          <p className="mt-1 rounded-[var(--p-r-sm)] bg-[var(--p-surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--p-ink-secondary)]">
                            {u.followupNote && <span>Note: {u.followupNote}</span>}
                            {u.nextFollowupAt && (
                              <span className="ml-2 font-medium text-[var(--p-accent)]">
                                · Follow-up: {new Date(u.nextFollowupAt).toLocaleDateString("en-IN")}
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openCreateInviteModal(u)}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden />
                          Create Invite
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openFollowupModal(u)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Plan Follow-up
                        </Button>
                        {waUrl && (
                          <Button href={waUrl} external variant="secondary" size="sm">
                            <MessageCircle className="h-3.5 w-3.5 text-[var(--p-accent)]" aria-hidden />
                            WhatsApp
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Customer's Weddings */}
                    {userWeddings.length > 0 ? (
                      <div className="mt-4 space-y-2 border-t border-[var(--p-border)] pt-3">
                        {userWeddings.map((w) => (
                          <div
                            key={w.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-medium text-[var(--p-ink)]">
                                  {coupleDisplayName(w.data)}
                                </span>
                                <Badge
                                  tone={
                                    w.paymentStatus === "paid" && !w.refunded
                                      ? "success"
                                      : w.paymentStatus === "upi_pending"
                                        ? "gold"
                                        : "neutral"
                                  }
                                >
                                  {w.refunded ? "refunded" : w.paymentStatus}
                                </Badge>
                                {w.published && <Badge tone="accent">Live</Badge>}
                              </div>
                              <p className="mt-0.5 text-xs text-[var(--p-muted)]">
                                /w/{w.slug} · {w.templateId} · {rsvpCounts[w.id] || 0} RSVPs
                                {w.utr ? ` · UTR: ${w.utr}` : ""}
                                {w.amountPaise ? ` · ${formatInr(w.amountPaise)}` : ""}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/w/${w.slug}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--p-ink-secondary)] hover:bg-white"
                              >
                                Preview
                                <ExternalLink className="h-3 w-3" aria-hidden />
                              </Link>
                              <Link
                                href={`/dashboard/${w.id}`}
                                className="inline-flex items-center rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--p-ink-secondary)] hover:bg-white"
                              >
                                Editor
                              </Link>

                              {w.paymentStatus === "upi_pending" && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  disabled={busyKey === `${w.id}:approve-upi`}
                                  onClick={() => void callWeddingAction(w.id, "approve-upi")}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                                  Approve UPI
                                </Button>
                              )}

                              {(w.paymentStatus !== "paid" || w.refunded) && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() => openGrantModal(w)}
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                                  Give Access
                                </Button>
                              )}

                              {w.paymentStatus === "paid" && !w.refunded && (
                                <>
                                  {w.published ? (
                                    <Button
                                      type="button"
                                      variant="secondary"
                                      size="sm"
                                      disabled={busyKey === `${w.id}:unpublish`}
                                      onClick={() => void callWeddingAction(w.id, "unpublish")}
                                    >
                                      Unpublish
                                    </Button>
                                  ) : (
                                    <Button
                                      type="button"
                                      variant="secondary"
                                      size="sm"
                                      disabled={busyKey === `${w.id}:publish`}
                                      onClick={() => void callWeddingAction(w.id, "publish")}
                                    >
                                      Publish
                                    </Button>
                                  )}
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={busyKey === `${w.id}:refund`}
                                    onClick={() => void callWeddingAction(w.id, "refund")}
                                  >
                                    Refund
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 border-t border-[var(--p-border)] pt-2.5 text-xs text-[var(--p-muted)]">
                        Signed in, no wedding site created yet.
                      </p>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Pending UPI Approvals */}
      {tab === "upi" && (
        <Card variant="default" padding="lg">
          <h2 className="text-lg font-semibold text-[var(--p-ink)]">Pending UPI Approvals</h2>
          <p className="mt-1 text-xs text-[var(--p-muted)]">
            Match the UTR below with your Google Pay / ICICI bank statement, then approve to publish the invite.
          </p>

          {pendingUpiWeddings.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No pending UPI submissions"
                description="When a customer submits a UTR from Step 4, it appears here for verification."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {pendingUpiWeddings.map((w) => {
                const owner = userById.get(w.userId);
                return (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-4"
                  >
                    <div>
                      <p className="text-base font-semibold text-[var(--p-ink)]">
                        {coupleDisplayName(w.data)}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--p-muted)]">
                        Customer: {owner?.email || w.userId}
                        {owner?.phone ? ` (${owner.phone})` : ""} · /w/{w.slug}
                      </p>
                      <p className="mt-1 font-mono text-xs font-semibold text-[var(--p-accent)]">
                        UTR: {w.utr || "—"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/w/${w.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] px-3 py-2 text-xs font-medium text-[var(--p-ink)]"
                      >
                        Preview
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={busyKey === `${w.id}:approve-upi`}
                        onClick={() => void callWeddingAction(w.id, "approve-upi")}
                      >
                        Approve UPI &amp; Publish
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: Accepted Payments */}
      {tab === "payments" && (
        <Card variant="default" padding="lg">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--p-ink)]">Accepted Payments</h2>
              <p className="mt-1 text-xs text-[var(--p-muted)]">
                All verified UPI and manually granted payments.
              </p>
            </div>
            <p className="text-sm font-semibold text-[var(--p-ink)]">
              Total: {formatInr(revenue.grossPaise)}
            </p>
          </div>

          {payments.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No accepted payments yet"
                description="Approved UPI payments and manual grants will appear here."
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--p-border)] text-xs uppercase tracking-wide text-[var(--p-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Couple &amp; Customer</th>
                    <th className="py-2.5 pr-4">Method</th>
                    <th className="py-2.5 pr-4">Reference / UTR</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--p-border)]">
                  {payments.map((p) => {
                    const w = weddingById.get(p.weddingId);
                    const owner = w ? userById.get(w.userId) : undefined;
                    return (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 text-xs text-[var(--p-muted)]">
                          {formatDateTime(p.createdAt)}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[var(--p-ink)]">
                            {w ? coupleDisplayName(w.data) : p.weddingId}
                          </p>
                          <p className="text-xs text-[var(--p-muted)]">
                            {owner?.email || "—"} {w ? `· /w/${w.slug}` : ""}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs uppercase text-[var(--p-ink-secondary)]">
                          {p.provider}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[var(--p-ink)]">
                          {w?.utr || p.paymentId}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[var(--p-ink)]">
                          {formatInr(p.amountPaise)}
                        </td>
                        <td className="py-3">
                          <Badge tone={p.status === "captured" ? "success" : "danger"}>
                            {p.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 4: Referrals & Payouts */}
      {tab === "templates" && <TemplateCatalogAdmin />}
      {tab === "referrals" && (
        <ReferralAdmin settings={settings} payouts={payouts} users={users} />
      )}

      {/* Modal: Plan Follow-up */}
      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Customer Follow-up"
        description={editingUser ? `${editingUser.name || editingUser.email}` : undefined}
      >
        <div className="space-y-4">
          <Input
            label="Phone / WhatsApp number"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
            placeholder="e.g. 9876543210"
          />
          <Select
            label="Follow-up stage"
            value={editFollowupStatus}
            onChange={(e) => setEditFollowupStatus(e.target.value as FollowupStatus)}
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="interested">Interested</option>
            <option value="paid">Paid</option>
            <option value="not_interested">Not interested</option>
          </Select>
          <Input
            label="Next follow-up date"
            type="date"
            value={editNextFollowup}
            onChange={(e) => setEditNextFollowup(e.target.value)}
          />
          <Textarea
            label="Follow-up notes"
            rows={3}
            value={editFollowupNote}
            onChange={(e) => setEditFollowupNote(e.target.value)}
            placeholder="e.g. Spoke on call, wants Royal Temple, will pay by evening"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="md" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={Boolean(editingUser && busyKey === `user:${editingUser.id}`)}
              onClick={() => void saveFollowup()}
            >
              Save Follow-up
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: Give Access / Mark Paid */}
      <Modal
        open={Boolean(grantWedding)}
        onClose={() => setGrantWedding(null)}
        title="Grant Access & Publish"
        description={
          grantWedding
            ? `Activate ${coupleDisplayName(grantWedding.data)} (/w/${grantWedding.slug}) and remove watermark.`
            : undefined
        }
      >
        <div className="space-y-4">
          <Input
            label="UPI / GPay Reference or UTR (optional)"
            value={grantUtr}
            onChange={(e) => setGrantUtr(e.target.value)}
            placeholder="e.g. 412345678901 or WhatsApp screenshot"
          />
          <Input
            label="Amount received (₹)"
            type="number"
            value={grantAmountInr}
            onChange={(e) => setGrantAmountInr(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="md" onClick={() => setGrantWedding(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={Boolean(grantWedding && busyKey === `${grantWedding.id}:mark-paid`)}
              onClick={() => void confirmGrantAccess()}
            >
              Confirm &amp; Publish Live
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: Create Invite for Customer */}
      <Modal
        open={Boolean(createForUser)}
        onClose={() => setCreateForUser(null)}
        title="Create Wedding Invite for Customer"
        description={createForUser ? `Owner: ${createForUser.name || createForUser.email}` : undefined}
      >
        <div className="space-y-4">
          <Input
            label="Groom name"
            value={createGroom}
            onChange={(e) => setCreateGroom(e.target.value)}
            placeholder="e.g. Akshay Chauhan"
          />
          <Input
            label="Bride name"
            value={createBride}
            onChange={(e) => setCreateBride(e.target.value)}
            placeholder="e.g. Vanshika Rajput"
          />
          <Select
            label="Template"
            value={createTemplateId}
            onChange={(e) => setCreateTemplateId(e.target.value as TemplateId)}
          >
            {LISTED_TEMPLATE_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="md" onClick={() => setCreateForUser(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={
                !createGroom.trim() ||
                !createBride.trim() ||
                Boolean(createForUser && busyKey === `create:${createForUser.id}`)
              }
              onClick={() => void confirmCreateInvite()}
            >
              Create &amp; Open Editor
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

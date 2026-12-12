import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Check,
  Clock,
  ExternalLink,
  Eye,
  HeartHandshake,
  MessageCircle,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Stat } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { TEMPLATE_LIST } from "@/lib/demo-data";
import { appUrl } from "@/lib/http";
import { canUseReferrals } from "@/lib/referral-access";
import type { WeddingRecord } from "@/lib/schema";
import {
  analyticsSummary,
  listGuests,
  listRsvps,
  listWeddingsForUser,
  referralDashboard,
} from "@/lib/store";
import { coupleDisplayName, PRICE_INR } from "@/lib/utils";

function statusBadge(w: WeddingRecord) {
  if (w.published && w.paymentStatus === "paid" && !w.refunded) {
    return <Badge tone="success">Live</Badge>;
  }
  if (w.paymentStatus === "upi_pending") {
    return <Badge tone="warning">Awaiting UPI</Badge>;
  }
  if (w.paymentStatus !== "paid") {
    return <Badge tone="gold">Draft · ₹{PRICE_INR} to publish</Badge>;
  }
  return <Badge tone="neutral">Draft</Badge>;
}

function pickFeatured(weddings: WeddingRecord[]) {
  return (
    weddings.find((w) => w.paymentStatus === "paid" && !w.refunded && w.published) ||
    weddings.find((w) => w.paymentStatus === "paid" && !w.refunded) ||
    weddings[0]
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const [weddings, referralsEligible] = await Promise.all([
    listWeddingsForUser(session.id),
    canUseReferrals(session.id),
  ]);
  const hasPaidWedding = referralsEligible;
  const featured = pickFeatured(weddings);
  const refStats = referralsEligible ? await referralDashboard(session.id) : null;

  let views = 0;
  let opens = 0;
  let attendingGuests = 0;
  let pendingRsvps = 0;

  if (featured) {
    const since = "1970-01-01T00:00:00.000Z";
    const [analytics, rsvps, guests] = await Promise.all([
      analyticsSummary(featured.id, since),
      listRsvps(featured.id),
      listGuests(featured.id),
    ]);
    views = analytics.views;
    opens = analytics.byGuestOpened;
    const yes = rsvps.filter((r) => r.attending);
    attendingGuests = yes.reduce((sum, r) => sum + r.guests, 0);
    pendingRsvps = Math.max(0, guests.length - rsvps.length);
  }

  const firstName = session.name?.split(/\s+/)[0] || session.email.split("@")[0];
  const shareUrl = featured ? appUrl(`/w/${featured.slug}`) : "";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="product-eyebrow">Welcome back, {firstName}</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
            Wedding Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {featured && pendingRsvps > 0 && (
            <Button href={`/dashboard/${featured.id}/rsvps`} variant="secondary" size="sm">
              {pendingRsvps} pending RSVPs
            </Button>
          )}
          <Button href="/dashboard/new" variant="primary" size="sm">
            <Plus className="h-4 w-4" aria-hidden />
            New invite
          </Button>
        </div>
      </header>

      {weddings.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-5 w-5" />}
          title="Create your first animated invite"
          description={`Start with Royal Temple, add your names and events, preview it live, and publish for ₹${PRICE_INR} when you're ready.`}
          action={
            <Button href="/dashboard/new" variant="primary" size="md">
              Create your invite
            </Button>
          }
        />
      ) : hasPaidWedding && featured ? (
        <PaidHome
          featured={featured}
          weddings={weddings}
          views={views}
          opens={opens}
          attendingGuests={attendingGuests}
          pendingRsvps={pendingRsvps}
          shareUrl={shareUrl}
          refStats={refStats}
          referralsEligible={referralsEligible}
        />
      ) : (
        <UnpaidHome weddings={weddings} featured={featured} />
      )}
    </div>
  );
}

function UnpaidHome({
  weddings,
  featured,
}: {
  weddings: WeddingRecord[];
  featured?: WeddingRecord;
}) {
  const checklist = [
    { label: "Pick Royal Temple template", done: true },
    { label: "Add couple names & events", done: Boolean(featured?.data.events?.length) },
    { label: "Preview live on mobile", done: false },
    { label: `Pay ₹${PRICE_INR} to publish`, done: false },
  ];

  return (
    <div className="space-y-6">
      <Card variant="default" padding="lg">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="product-eyebrow">Launch checklist</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--p-ink)]">
              Finish personalising your invite
            </h2>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {checklist.map((item, i) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm text-[var(--p-ink-secondary)]">
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      item.done
                        ? "bg-[var(--p-accent)] text-white"
                        : "border border-[var(--p-border-strong)] bg-[var(--p-surface-subtle)] text-[var(--p-muted)]"
                    }`}
                  >
                    {item.done ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
          {featured && (
            <Button href={`/dashboard/${featured.id}`} variant="primary" size="md">
              Continue editing — {coupleDisplayName(featured.data)}
            </Button>
          )}
        </div>
      </Card>

      <InviteList weddings={weddings} />
    </div>
  );
}

function PaidHome({
  featured,
  weddings,
  views,
  opens,
  attendingGuests,
  pendingRsvps,
  shareUrl,
  refStats,
  referralsEligible,
}: {
  featured: WeddingRecord;
  weddings: WeddingRecord[];
  views: number;
  opens: number;
  attendingGuests: number;
  pendingRsvps: number;
  shareUrl: string;
  refStats: Awaited<ReturnType<typeof referralDashboard>> | null;
  referralsEligible: boolean;
}) {
  const meta = TEMPLATE_LIST.find((t) => t.id === featured.templateId);

  return (
    <div className="space-y-6">
      {/* Featured Live Banner */}
      <Card
        variant="elevated"
        padding="lg"
        className="border-[var(--p-border-strong)] bg-gradient-to-br from-[#2B1418] to-[#581623] text-white"
        style={{ backgroundColor: "#2B1418" }}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              {statusBadge(featured)}
              <span className="text-xs text-white/75">{meta?.name || featured.templateId}</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white">
              {coupleDisplayName(featured.data)}
            </h2>
            <p className="mt-1 text-sm text-white/80">
              {featured.data.venueAddress || "Your wedding venue"} · /w/{featured.slug}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${shareUrl}`)}`}
              external
              variant="secondary"
              size="md"
              className="!border-white/20 !bg-white !text-[#1C1917]"
            >
              <MessageCircle className="h-4 w-4 text-[var(--p-accent)]" aria-hidden />
              Share on WhatsApp
            </Button>
            <Button
              href={`/w/${featured.slug}`}
              external
              variant="ghost"
              size="md"
              className="!border !border-white/30 !text-white hover:!bg-white/10"
            >
              View live
              <ExternalLink className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      </Card>

      {/* Readable Stats or First-run Checklist */}
      {views + opens + attendingGuests + pendingRsvps > 0 ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <Stat label="Page views" value={views} hint="All time" icon={<Eye className="h-4 w-4" />} />
          <Stat label="Guest opens" value={opens} hint="Unique links" icon={<HeartHandshake className="h-4 w-4" />} />
          <Stat label="Attending" value={attendingGuests} hint="Confirmed guests" icon={<Users className="h-4 w-4" />} />
          <Stat label="Pending RSVPs" value={pendingRsvps} hint="Awaiting reply" icon={<Clock className="h-4 w-4" />} />
        </div>
      ) : (
        <Card variant="default" padding="md">
          <p className="product-eyebrow">First-run checklist</p>
          <h3 className="mt-1.5 font-serif text-xl font-semibold text-[var(--p-ink)]">
            Get your first family RSVPs
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Link
              href={`/dashboard/${featured.id}/rsvps`}
              className="rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3.5 transition hover:border-[var(--p-border-strong)]"
            >
              <p className="text-sm font-semibold text-[var(--p-ink)]">1. Add guest links</p>
              <p className="mt-1 text-xs text-[var(--p-muted)]">Generate personalised invite links for each family.</p>
            </Link>
            <Link
              href={`/dashboard/${featured.id}`}
              className="rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3.5 transition hover:border-[var(--p-border-strong)]"
            >
              <p className="text-sm font-semibold text-[var(--p-ink)]">2. Verify map &amp; UPI</p>
              <p className="mt-1 text-xs text-[var(--p-muted)]">Double-check ceremony timings and directions.</p>
            </Link>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${shareUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3.5 transition hover:border-[var(--p-border-strong)]"
            >
              <p className="text-sm font-semibold text-[var(--p-ink)]">3. Send first invite</p>
              <p className="mt-1 text-xs text-[var(--p-muted)]">Share via WhatsApp; stats appear as guests open it.</p>
            </a>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <InviteList weddings={weddings} />

        <div className="space-y-4">
          <Card variant="default" padding="md">
            <h3 className="text-base font-semibold text-[var(--p-ink)]">Share your invite</h3>
            <p className="mt-3 break-all rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--p-ink-secondary)]">
              {shareUrl.replace(/^https?:\/\//, "")}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
                external
                variant="primary"
                size="sm"
              >
                Share via WhatsApp
              </Button>
              <Button href={`/dashboard/${featured.id}/rsvps`} variant="secondary" size="sm">
                Manage guests
              </Button>
            </div>
          </Card>

          {referralsEligible && refStats && (
            <Card variant="subtle" padding="md">
              <p className="product-eyebrow">Refer &amp; earn</p>
              <h3 className="mt-2 text-base font-semibold text-[var(--p-ink)]">
                Earn on every couple you refer
              </h3>
              <p className="mt-1 text-sm text-[var(--p-muted)]">{refStats.phaseDescription}</p>
              <Link
                href="/dashboard/referrals"
                className="mt-2 inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--p-accent)] hover:underline"
              >
                Open referral dashboard →
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function InviteList({ weddings }: { weddings: WeddingRecord[] }) {
  return (
    <Card variant="default" padding="md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-border)] pb-4">
        <h3 className="text-base font-semibold text-[var(--p-ink)]">My invitations</h3>
        <Button href="/dashboard/new" variant="secondary" size="sm">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          New invite
        </Button>
      </div>
      <ul className="divide-y divide-[var(--p-border)]">
        {weddings.map((w) => {
          const meta = TEMPLATE_LIST.find((t) => t.id === w.templateId);
          return (
            <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold text-[var(--p-ink)]">
                    {coupleDisplayName(w.data)}
                  </p>
                  {statusBadge(w)}
                </div>
                <p className="mt-0.5 text-xs text-[var(--p-muted)]">
                  {meta?.name || w.templateId} · /w/{w.slug}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button href={`/dashboard/${w.id}`} variant="secondary" size="sm">
                  Edit
                </Button>
                <Button href={`/dashboard/${w.id}/rsvps`} variant="ghost" size="sm">
                  RSVPs
                </Button>
                <Button href={`/w/${w.slug}`} external variant="ghost" size="sm">
                  View
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

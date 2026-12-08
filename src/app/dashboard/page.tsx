import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { TEMPLATE_LIST } from "@/lib/demo-data";
import { canUseReferrals } from "@/lib/referral-access";
import { appUrl } from "@/lib/http";
import {
  analyticsSummary,
  listGuests,
  listRsvps,
  listWeddingsForUser,
  referralDashboard,
} from "@/lib/store";
import { PRICE_INR } from "@/lib/utils";
import type { WeddingRecord } from "@/lib/schema";

function statusBadge(w: WeddingRecord) {
  if (w.published && w.paymentStatus === "paid" && !w.refunded) {
    return <span className="dash-badge-live">● Live</span>;
  }
  if (w.paymentStatus === "upi_pending") {
    return <span className="dash-badge-pay">Awaiting UPI</span>;
  }
  if (w.paymentStatus !== "paid") {
    return <span className="dash-badge-pay">Publish — ₹{PRICE_INR}</span>;
  }
  return <span className="dash-badge-draft">Draft</span>;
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
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dash-eyebrow">Namaste, {firstName}</p>
          <h1 className="dash-h1 mt-1">Your wedding desk</h1>
        </div>
        {featured && pendingRsvps > 0 && (
          <Link href={`/dashboard/${featured.id}/rsvps`} className="dash-btn-ghost !min-h-9 !text-sm">
            {pendingRsvps} pending RSVPs
          </Link>
        )}
      </header>

      {weddings.length === 0 ? (
        <UnpaidEmpty />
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
    </>
  );
}

function UnpaidEmpty() {
  return (
    <div className="dash-card p-6 sm:p-8">
      <p className="dash-eyebrow">Get started</p>
      <h2 className="dash-h2 mt-2">Create your first animated invite</h2>
      <p className="dash-muted mt-3 max-w-md">
        Pick Royal Temple, add your names, preview live, then publish for ₹{PRICE_INR} when you are
        ready.
      </p>
      <Link href="/dashboard/new" className="dash-btn-gold mt-6 inline-flex">
        Start onboarding
      </Link>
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
  const meta = featured ? TEMPLATE_LIST.find((t) => t.id === featured.templateId) : null;
  return (
    <div className="space-y-6">
      <div className="dash-card p-6">
        <p className="dash-eyebrow">Setup checklist</p>
        <h2 className="dash-h2 mt-2">Almost there — publish when ready</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            "Pick your template",
            "Add names & events",
            "Preview on your phone",
            `Pay ₹${PRICE_INR} to go live`,
          ].map((item, i) => (
            <li key={item} className="flex items-center gap-2 text-sm text-kt-muted">
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
                  i < 2 ? "border-kt-maroon bg-kt-maroon text-kt-on-dark" : "border-kt-gold/50"
                }`}
              >
                {i < 2 ? "✓" : i + 1}
              </span>
              {item}
            </li>
          ))}
        </ul>
        {featured && (
          <Link href={`/dashboard/${featured.id}`} className="dash-btn-gold mt-6 inline-flex">
            Continue editing — {featured.data.groomName} & {featured.data.brideName}
          </Link>
        )}
      </div>

      <InviteList weddings={weddings} />
      {featured && (
        <p className="dash-muted text-sm">
          {meta?.name || featured.templateId} · /w/{featured.slug} · {featured.paymentStatus}
        </p>
      )}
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
  refStats: Awaited<ReturnType<typeof referralDashboard>>;
  referralsEligible: boolean;
}) {
  const meta = TEMPLATE_LIST.find((t) => t.id === featured.templateId);
  return (
    <div className="space-y-6">
      <div className="dash-hero">
        <div className="dash-hero-art" aria-hidden />
        <div className="relative z-[1]">
          <div className="flex flex-wrap items-center gap-2">
            {statusBadge(featured)}
            <span className="text-sm opacity-80">{meta?.name || featured.templateId}</span>
          </div>
          <h2 className="mt-2 font-kt-display text-3xl font-semibold text-kt-on-dark sm:text-4xl">
            {featured.data.brideName}{" "}
            <span className="font-kt-display italic text-kt-gold-light">&amp;</span>{" "}
            {featured.data.groomName}
          </h2>
          <p className="mt-1 text-sm opacity-80">
            {featured.data.venueAddress || "Your city"} · /w/{featured.slug}
          </p>
        </div>
        <div className="relative z-[1] flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${shareUrl}`)}`}
            className="dash-btn-gold !text-sm"
            target="_blank"
            rel="noreferrer"
          >
            Share on WhatsApp
          </a>
          <Link href={`/w/${featured.slug}`} className="dash-btn-ghost !border-kt-on-dark/60 !text-kt-on-dark" target="_blank">
            View live
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {[
          { label: "Views", value: views, hint: "all time" },
          { label: "Visitors", value: opens, hint: "unique sessions" },
          { label: "Attending", value: attendingGuests, hint: "guest headcount" },
          { label: "Pending", value: pendingRsvps, hint: "awaiting RSVP" },
        ].map((kpi) => (
          <div key={kpi.label} className="dash-card p-4">
            <p className="dash-eyebrow !text-[9px]">{kpi.label}</p>
            <p className="dash-kpi mt-1">{kpi.value}</p>
            <p className="dash-muted text-xs">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
        <InviteList weddings={weddings} />
        <div className="space-y-4">
          <div className="dash-card p-5">
            <h3 className="dash-h2 text-xl">Share your invite</h3>
            <p className="mt-3 break-all rounded-xl border border-dashed border-kt-gold/50 bg-[#fffdf6] px-3 py-2 font-mono text-sm text-kt-muted">
              {shareUrl.replace(/^https?:\/\//, "")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
                className="dash-btn-primary !text-sm"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
              <span className="dash-muted self-center text-xs">Copy from the live invite URL</span>
            </div>
          </div>

          {referralsEligible && refStats && (
            <div className="dash-ref-card">
              <p className="dash-eyebrow !text-kt-gold-light">Refer &amp; earn</p>
              <h3 className="mt-2 font-kt-display text-2xl font-semibold text-kt-on-dark">
                Earn on every couple you refer
              </h3>
              <p className="mt-2 text-sm text-kt-on-dark/85">{refStats.phaseDescription}</p>
              <Link href="/dashboard/referrals" className="mt-4 inline-flex text-sm font-semibold text-kt-gold-light">
                Open referral dashboard →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InviteList({ weddings }: { weddings: WeddingRecord[] }) {
  return (
    <div className="dash-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="dash-h2 text-xl">My invites</h3>
        <Link href="/dashboard/new" className="dash-btn-ghost !min-h-9 !text-sm">
          + New invite
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-kt-gold/20">
        {weddings.map((w) => {
          const meta = TEMPLATE_LIST.find((t) => t.id === w.templateId);
          return (
            <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-kt-display text-xl text-kt-maroon-deep">
                    {w.data.groomName} & {w.data.brideName}
                  </p>
                  {statusBadge(w)}
                </div>
                <p className="dash-muted text-sm">
                  {meta?.name || w.templateId} · /w/{w.slug}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-semibold text-kt-maroon">
                <Link href={`/dashboard/${w.id}`}>Edit</Link>
                <Link href={`/dashboard/${w.id}/rsvps`}>RSVPs</Link>
                <Link href={`/w/${w.slug}`} target="_blank">
                  View
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
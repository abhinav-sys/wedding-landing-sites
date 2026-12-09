import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Download, Users } from "lucide-react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { getSession } from "@/lib/auth";
import {
  formatFunctionsList,
  mealChoiceLabels,
  summarizeRsvpFunctions,
} from "@/lib/rsvp";
import { getWeddingById, listRsvps } from "@/lib/store";

export default async function RsvpsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) notFound();
  if (wedding.userId !== session.id && session.role !== "admin") redirect("/dashboard");

  const rsvps = await listRsvps(id);
  const attending = rsvps.filter((r) => r.attending);
  const guestCount = attending.reduce((sum, r) => sum + r.guests, 0);
  const byEvent = summarizeRsvpFunctions(rsvps, wedding.data.events);

  return (
    <div className="space-y-6">
      <Link
        href={`/dashboard/${id}`}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to editor
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="product-eyebrow">Guest responses</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
            RSVP responses
          </h1>
          <p className="mt-1 text-sm text-[var(--p-muted)]">
            {attending.length} attending replies · {guestCount} total guests ·{" "}
            {wedding.data.groomName} &amp; {wedding.data.brideName}
          </p>
        </div>
        <Button href={`/api/weddings/${id}/rsvps?format=csv`} variant="primary" size="sm">
          <Download className="h-4 w-4" aria-hidden />
          Export CSV
        </Button>
      </header>

      {byEvent.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {byEvent.map((stat) => (
            <Card key={stat.eventId} variant="subtle" padding="sm" className="text-xs">
              <span className="font-semibold text-[var(--p-accent)]">{stat.eventName}</span>
              <span className="text-[var(--p-muted)]">
                {": "}
                {stat.guests} guests · {stat.meals.veg} veg / {stat.meals.non_veg} non-veg /{" "}
                {stat.meals.jain} jain
              </span>
            </Card>
          ))}
        </div>
      )}

      {rsvps.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No RSVPs yet"
          description="Share your invite link on WhatsApp to start collecting event-wise guest confirmations."
        />
      ) : (
        <>
          {/* Mobile cards (< 640px) — zero horizontal overflow */}
          <div className="space-y-3 sm:hidden">
            {rsvps.map((r) => (
              <Card key={r.id} variant="default" padding="md" className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[var(--p-ink)]">{r.name}</p>
                  <Badge tone={r.attending ? "success" : "danger"}>
                    {r.attending ? `${r.guests} attending` : "Declined"}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--p-muted)]">
                  Meal: {mealChoiceLabels[r.mealChoice]}
                  {r.phone ? ` · ${r.phone}` : ""}
                </p>
                {formatFunctionsList(r) && (
                  <p className="text-xs text-[var(--p-ink-secondary)]">
                    Events: {formatFunctionsList(r)}
                  </p>
                )}
                {r.message && <p className="text-xs italic text-[var(--p-muted)]">{r.message}</p>}
              </Card>
            ))}
          </div>

          {/* Desktop / tablet table (>= 640px) */}
          <Card variant="default" padding="none" className="hidden overflow-x-auto sm:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--p-border)] bg-[var(--p-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--p-muted)]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Guests</th>
                  <th className="px-4 py-3">Meal</th>
                  <th className="px-4 py-3">Functions</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--p-border)]">
                {rsvps.map((r) => (
                  <tr key={r.id} className="text-[var(--p-ink)]">
                    <td className="px-4 py-3 font-medium">
                      {r.name}
                      {!r.attending && (
                        <Badge tone="danger" className="ml-2">
                          declined
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{r.guests}</td>
                    <td className="px-4 py-3">{mealChoiceLabels[r.mealChoice]}</td>
                    <td className="px-4 py-3">
                      {formatFunctionsList(r) || "—"}
                      {r.functions.filter((f) => f.attending).length > 0 && (
                        <div className="mt-1 text-[11px] text-[var(--p-muted)]">
                          {r.functions
                            .filter((f) => f.attending)
                            .map(
                              (f) =>
                                `${f.eventName}: ${f.guests} · ${mealChoiceLabels[f.mealChoice]}`,
                            )
                            .join(" · ")}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">{r.phone || "—"}</td>
                    <td className="px-4 py-3">{r.message || "—"}</td>
                    <td className="px-4 py-3 text-xs text-[var(--p-muted)]">
                      {new Date(r.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}

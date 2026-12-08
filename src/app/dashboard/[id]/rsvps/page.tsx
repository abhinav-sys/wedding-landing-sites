import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/marketing/SiteHeader";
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
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-5xl px-5 py-10">
        <Link href={`/dashboard/${id}`} className="text-xs text-gold-soft/70 hover:text-gold">
          ← Back to editor
        </Link>
        <h1 className="mt-4 font-playfair text-4xl text-ivory">RSVP responses</h1>
        <p className="mt-2 text-sm text-gold-soft/70">
          {attending.length} responses · {guestCount} guests ·{" "}
          {wedding.data.groomName} & {wedding.data.brideName}
        </p>
        <a
          href={`/api/weddings/${id}/rsvps?format=csv`}
          className="btn-gold mt-6 inline-flex"
        >
          Export CSV
        </a>

        {byEvent.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {byEvent.map((stat) => (
              <div
                key={stat.eventId}
                className="rounded border border-gold/25 bg-black/20 px-3 py-2 text-xs text-ivory/90"
              >
                <span className="font-medium text-gold">{stat.eventName}</span>
                <span className="opacity-80">
                  {": "}
                  {stat.guests} guests · {stat.meals.veg} veg / {stat.meals.non_veg} non-veg /{" "}
                  {stat.meals.jain} jain
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="panel mt-8 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gold/20 text-xs uppercase tracking-wide text-gold">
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
            <tbody>
              {rsvps.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-gold-soft/60">
                    No RSVPs yet.
                  </td>
                </tr>
              )}
              {rsvps.map((r) => (
                <tr key={r.id} className="border-b border-gold/10 text-ivory/90">
                  <td className="px-4 py-3">
                    {r.name}
                    {!r.attending && (
                      <span className="ml-2 text-xs text-terracotta/80">declined</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{r.guests}</td>
                  <td className="px-4 py-3">{mealChoiceLabels[r.mealChoice]}</td>
                  <td className="px-4 py-3">
                    {formatFunctionsList(r) || (r.attending ? "—" : "—")}
                    {r.functions.filter((f) => f.attending).length > 0 && (
                      <div className="mt-1 text-[11px] text-gold-soft/60">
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
                  <td className="px-4 py-3 text-xs opacity-70">
                    {new Date(r.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

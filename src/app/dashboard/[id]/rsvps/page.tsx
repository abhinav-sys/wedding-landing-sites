import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
    <>
      <Link href={`/dashboard/${id}`} className="text-sm font-semibold text-kt-maroon">
        ← Editor
      </Link>
      <h1 className="dash-h1 mt-4">RSVP responses</h1>
      <p className="dash-muted mt-2">
        {attending.length} responses · {guestCount} guests · {wedding.data.groomName} &{" "}
        {wedding.data.brideName}
      </p>
      <a href={`/api/weddings/${id}/rsvps?format=csv`} className="dash-btn-gold mt-6 inline-flex">
        Export CSV
      </a>

      {byEvent.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {byEvent.map((stat) => (
            <div
              key={stat.eventId}
              className="dash-card rounded-kt-md px-3 py-2 text-xs text-kt-ink"
            >
              <span className="font-semibold text-kt-maroon">{stat.eventName}</span>
              <span className="text-kt-muted">
                {": "}
                {stat.guests} guests · {stat.meals.veg} veg / {stat.meals.non_veg} non-veg /{" "}
                {stat.meals.jain} jain
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="dash-card mt-8 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-kt-gold/25 text-xs font-kt-label uppercase tracking-wide text-kt-gold-text">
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
                  <td colSpan={7} className="px-4 py-8 text-kt-muted">
                    No RSVPs yet.
                  </td>
                </tr>
              )}
              {rsvps.map((r) => (
                <tr key={r.id} className="border-b border-kt-gold/15 text-kt-ink">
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
                      <div className="mt-1 text-[11px] text-kt-muted">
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
    </>
  );
}

import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getWeddingById, listRsvps } from "@/lib/store";
import { forbidden, jsonError, jsonOk, notFound, unauthorized } from "@/lib/http";
import {
  formatFunctionsList,
  formatPerFunctionGuests,
  formatPerFunctionMeals,
  mealChoiceLabels,
  summarizeRsvpFunctions,
} from "@/lib/rsvp";
import type { RsvpRecord } from "@/lib/schema";

type Ctx = { params: Promise<{ id: string }> };

function toCsv(rows: RsvpRecord[]) {
  const header = [
    "name",
    "guests",
    "mealChoice",
    "phone",
    "attending",
    "functions",
    "perFunctionGuests",
    "perFunctionMeals",
    "message",
    "createdAt",
  ];
  const escape = (v: string | number | boolean) => {
    const s = String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        r.name,
        r.guests,
        mealChoiceLabels[r.mealChoice],
        r.phone,
        r.attending,
        formatFunctionsList(r),
        formatPerFunctionGuests(r),
        formatPerFunctionMeals(r),
        r.message,
        r.createdAt,
      ]
        .map(escape)
        .join(","),
    ),
  ];
  return lines.join("\n");
}

export async function GET(req: NextRequest, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const wedding = await getWeddingById(id);
    if (!wedding) return notFound("Wedding not found");
    if (wedding.userId !== session.id && session.role !== "admin") {
      return forbidden();
    }

    const rsvps = await listRsvps(id);
    const format = req.nextUrl.searchParams.get("format");

    if (format === "csv") {
      const csv = toCsv(rsvps);
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rsvps-${wedding.slug}.csv"`,
        },
      });
    }

    const attending = rsvps.filter((r) => r.attending);
    const declined = rsvps.filter((r) => !r.attending);
    const guestCount = attending.reduce((sum, r) => sum + r.guests, 0);
    const byEvent = summarizeRsvpFunctions(rsvps, wedding.data.events);

    return jsonOk({
      ok: true,
      rsvps,
      counts: {
        total: rsvps.length,
        attending: attending.length,
        declined: declined.length,
        guests: guestCount,
        byEvent,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    return jsonError("Could not load RSVPs", 500);
  }
}

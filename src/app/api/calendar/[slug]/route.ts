import { NextRequest } from "next/server";
import { buildIcsAll, buildIcsEvent, icsFilename } from "@/lib/calendar";
import { notFound } from "@/lib/http";
import { getWeddingBySlug } from "@/lib/store";

type Ctx = { params: Promise<{ slug: string }> };

function canServeCalendar(wedding: {
  published: boolean;
  paymentStatus: string;
  slug: string;
}) {
  if (wedding.slug.startsWith("demo-")) return true;
  return wedding.published && wedding.paymentStatus === "paid";
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { slug } = await ctx.params;
  const wedding = await getWeddingBySlug(slug);
  if (!wedding || !canServeCalendar(wedding)) {
    return notFound("Calendar not available");
  }

  const eventId = req.nextUrl.searchParams.get("eventId");
  const coupleTitle = `${wedding.data.groomName} & ${wedding.data.brideName}`;
  const meta = {
    coupleTitle,
    description: wedding.data.invitationLine,
  };

  if (eventId) {
    const event = wedding.data.events.find((e) => e.id === eventId);
    if (!event) return notFound("Event not found");
    const ics = buildIcsEvent(event, meta);
    if (!ics) return notFound("Could not build calendar event");
    return new Response(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${icsFilename(event.name, slug)}"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  if (wedding.data.events.length === 0) {
    return notFound("No events to export");
  }

  const ics = buildIcsAll(wedding.data.events, meta);
  if (!ics) return notFound("Could not build calendar");
  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${icsFilename("all", slug, true)}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}

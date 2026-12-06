import { requireAdmin } from "@/lib/auth";
import { listUsers, listWeddings } from "@/lib/store";
import { listRsvps } from "@/lib/store";
import { forbidden, jsonError, jsonOk, unauthorized } from "@/lib/http";

export async function GET() {
  try {
    await requireAdmin();
    const [users, weddings] = await Promise.all([listUsers(), listWeddings()]);

    const payments = weddings.map((w) => ({
      weddingId: w.id,
      slug: w.slug,
      couple: `${w.data.groomName} & ${w.data.brideName}`,
      plan: w.plan,
      paymentStatus: w.paymentStatus,
      utr: w.utr,
      razorpayOrderId: w.razorpayOrderId,
      razorpayPaymentId: w.razorpayPaymentId,
      published: w.published,
      updatedAt: w.updatedAt,
    }));

    const rsvpCounts = await Promise.all(
      weddings.map(async (w) => ({
        weddingId: w.id,
        count: (await listRsvps(w.id)).length,
      })),
    );

    return jsonOk({
      ok: true,
      users,
      weddings,
      payments,
      rsvpCounts,
      stats: {
        users: users.length,
        weddings: weddings.length,
        paid: weddings.filter((w) => w.paymentStatus === "paid").length,
        upiPending: weddings.filter((w) => w.paymentStatus === "upi_pending")
          .length,
        published: weddings.filter((w) => w.published).length,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return unauthorized();
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return forbidden();
    }
    return jsonError("Could not load admin overview", 500);
  }
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LISTED_TEMPLATE_LIST, TEMPLATE_LIST } from "@/lib/demo-data";
import { listWeddingsForUser } from "@/lib/store";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { CreateWeddingForm } from "@/components/dashboard/CreateWeddingForm";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const weddings = await listWeddingsForUser(session.id);

  return (
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-label">Dashboard</p>
            <h1 className="font-playfair text-4xl text-ivory">Your weddings</h1>
            <p className="mt-2 text-sm text-gold-soft/80">
              Namaste {session.name || session.email.split("@")[0]} — edit anytime, publish when ready.
            </p>
          </div>
          <Link href="/dashboard/referrals" className="btn-ghost">
            Referrals
          </Link>
          {session.role === "admin" && (
            <Link href="/admin" className="btn-ghost">
              Admin panel
            </Link>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="panel p-6">
            <h2 className="font-display text-xs uppercase tracking-[0.28em] text-gold">
              Your sites
            </h2>
            {weddings.length === 0 ? (
              <p className="mt-4 text-sm text-gold-soft/70">
                No weddings yet. Pick a template on the right to begin.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {weddings.map((w) => {
                  const meta = TEMPLATE_LIST.find((t) => t.id === w.templateId);
                  return (
                    <li
                      key={w.id}
                      className="flex flex-wrap items-center justify-between gap-3 border border-gold/15 bg-forest-deep/40 px-4 py-3"
                    >
                      <div>
                        <p className="font-cormorant text-xl text-ivory">
                          {w.data.groomName} & {w.data.brideName}
                        </p>
                        <p className="text-xs text-gold-soft/70">
                          /w/{w.slug} · {meta?.name || w.templateId} · {w.paymentStatus}
                          {w.published ? " · live" : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/dashboard/${w.id}`} className="btn-gold !px-4 !py-2 text-xs">
                          Edit
                        </Link>
                        <Link
                          href={`/w/${w.slug}`}
                          className="btn-ghost !px-4 !py-2 text-xs"
                          target="_blank"
                        >
                          View
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel p-6">
            <h2 className="font-display text-xs uppercase tracking-[0.28em] text-gold">
              Create new
            </h2>
            <p className="mt-2 text-sm text-gold-soft/70">
              Choose a theme — you can switch later without losing details.
            </p>
            <CreateWeddingForm templates={LISTED_TEMPLATE_LIST} />
          </section>
        </div>
      </main>
    </div>
  );
}

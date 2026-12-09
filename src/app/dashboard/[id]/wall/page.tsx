import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { WallDesk } from "@/components/dashboard/WallDesk";
import { getSession } from "@/lib/auth";
import { getWeddingById, listBlessings, listGuestPhotos } from "@/lib/store";

export default async function WallPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const wedding = await getWeddingById(id);
  if (!wedding) notFound();
  if (wedding.userId !== session.id && session.role !== "admin") redirect("/dashboard");
  const [blessings, photos] = await Promise.all([
    listBlessings(id, false),
    listGuestPhotos(id, false),
  ]);

  return (
    <div className="space-y-6">
      <Link
        href={`/dashboard/${id}`}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--p-muted)] transition hover:text-[var(--p-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to editor
      </Link>
      <div>
        <p className="product-eyebrow">Moderation</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
          Shagun &amp; guest photos
        </h1>
        <p className="mt-1 text-sm text-[var(--p-muted)]">
          {wedding.data.groomName} &amp; {wedding.data.brideName}. Hide a blessing or approve a guest
          photo before it shows on your invite.
        </p>
      </div>
      <WallDesk weddingId={id} blessings={blessings} photos={photos} />
    </div>
  );
}

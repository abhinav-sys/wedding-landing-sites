import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WallDesk } from "@/components/dashboard/WallDesk";
import { SiteHeader } from "@/components/marketing/SiteHeader";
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
    <div className="kalash-shell min-h-screen">
      <SiteHeader variant="console" />
      <main className="mx-auto max-w-5xl px-5 py-10">
        <Link href={`/dashboard/${id}`} className="text-xs text-gold-soft/70 hover:text-gold">
          ← Back to editor
        </Link>
        <h1 className="mt-4 font-playfair text-4xl text-ivory">Shagun and photos</h1>
        <p className="mt-2 text-sm text-gold-soft/70">
          {wedding.data.groomName} & {wedding.data.brideName}. Hide a blessing or approve a guest photo.
        </p>
        <WallDesk weddingId={id} blessings={blessings} photos={photos} />
      </main>
    </div>
  );
}

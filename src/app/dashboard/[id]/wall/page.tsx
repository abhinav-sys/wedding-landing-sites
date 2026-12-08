import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
    <>
      <Link href={`/dashboard/${id}`} className="text-sm font-semibold text-kt-maroon">
        ← Editor
      </Link>
      <h1 className="dash-h1 mt-4">Shagun and photos</h1>
      <p className="dash-muted mt-2">
        {wedding.data.groomName} & {wedding.data.brideName}. Hide a blessing or approve a guest
        photo.
      </p>
      <div className="mt-6">
        <WallDesk weddingId={id} blessings={blessings} photos={photos} />
      </div>
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { BlessingRecord, GuestPhotoRecord } from "@/lib/schema";

export function WallDesk({
  weddingId,
  blessings,
  photos,
}: {
  weddingId: string;
  blessings: BlessingRecord[];
  photos: GuestPhotoRecord[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function hide(id: string, hidden: boolean) {
    const res = await fetch(`/api/weddings/${weddingId}/blessings/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || "Could not update blessing");
      return;
    }
    setMessage(hidden ? "Blessing hidden from the invite." : "Blessing is visible again.");
    router.refresh();
  }

  async function setStatus(id: string, status: GuestPhotoRecord["status"]) {
    const res = await fetch(`/api/weddings/${weddingId}/photos/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || "Could not update photo");
      return;
    }
    setMessage(`Photo ${status}.`);
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-10">
      {message && <p className="text-sm text-gold-soft">{message}</p>}
      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.22em] text-gold">Blessings</h2>
        <ul className="mt-4 space-y-3">
          {blessings.length === 0 && <li className="text-sm text-gold-soft/60">No blessings yet.</li>}
          {blessings.map((row) => (
            <li key={row.id} className="panel px-4 py-3 text-sm text-ivory">
              <p className="font-medium">
                {row.name}
                {row.hidden ? " · hidden" : ""}
              </p>
              <p className="text-gold-soft/80">{row.message}</p>
              {row.sentShagun && (
                <p className="text-xs text-gold">Sent shagun{row.amountNote ? ` · ${row.amountNote}` : ""}</p>
              )}
              <button type="button" className="btn-ghost mt-2 !px-3 !py-1 text-xs" onClick={() => void hide(row.id, !row.hidden)}>
                {row.hidden ? "Show on invite" : "Hide"}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.22em] text-gold">Guest photos</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {photos.length === 0 && <li className="text-sm text-gold-soft/60">No uploads yet.</li>}
          {photos.map((photo) => (
            <li key={photo.id} className="panel overflow-hidden text-sm text-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.caption || photo.guestName} className="h-48 w-full object-cover" />
              <div className="px-4 py-3">
                <p>
                  {photo.guestName} · {photo.status}
                </p>
                {photo.caption && <p className="text-gold-soft/70">{photo.caption}</p>}
                <div className="mt-2 flex gap-2">
                  <button type="button" className="btn-gold !px-3 !py-1 text-xs" onClick={() => void setStatus(photo.id, "approved")}>
                    Approve
                  </button>
                  <button type="button" className="btn-ghost !px-3 !py-1 text-xs" onClick={() => void setStatus(photo.id, "rejected")}>
                    Reject
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

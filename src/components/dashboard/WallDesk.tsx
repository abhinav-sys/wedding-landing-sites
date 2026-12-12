"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera, MessageSquareHeart } from "lucide-react";
import { Badge, Button, Card, EmptyState, Toast } from "@/components/ui";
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
    <div className="space-y-8">
      {message && <Toast tone="info" message={message} onDismiss={() => setMessage("")} />}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--p-ink)]">Guest blessings</h2>
          <Badge tone="neutral">{blessings.length}</Badge>
        </div>

        {blessings.length === 0 ? (
          <EmptyState
            icon={<MessageSquareHeart className="h-5 w-5" />}
            title="No blessings yet"
            description="When guests send wishes or shagun notes from your invite, they will appear here for moderation."
          />
        ) : (
          <ul className="space-y-3">
            {blessings.map((row) => (
              <li key={row.id}>
                <Card variant="default" padding="md" className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[var(--p-ink)]">{row.name}</p>
                      {row.hidden && <Badge tone="warning">Hidden</Badge>}
                      {row.sentShagun && (
                        <Badge tone="gold">
                          Sent shagun{row.amountNote ? ` · ${row.amountNote}` : ""}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-[var(--p-muted)]">{row.message}</p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void hide(row.id, !row.hidden)}
                  >
                    {row.hidden ? "Show on invite" : "Hide"}
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--p-ink)]">Guest photos</h2>
          <Badge tone="neutral">{photos.length}</Badge>
        </div>

        {photos.length === 0 ? (
          <EmptyState
            icon={<Camera className="h-5 w-5" />}
            title="No guest photos yet"
            description="Photos uploaded by guests to your wedding wall will appear here so you can approve or reject them."
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {photos.map((photo) => (
              <li key={photo.id}>
                <Card variant="default" padding="none" className="overflow-hidden">
                  <div className="relative h-48 w-full bg-[var(--p-surface-subtle)]">
                    <Image
                      src={photo.url}
                      alt={photo.caption || photo.guestName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--p-ink)]">{photo.guestName}</p>
                      <Badge
                        tone={
                          photo.status === "approved"
                            ? "success"
                            : photo.status === "rejected"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {photo.status}
                      </Badge>
                    </div>
                    {photo.caption && (
                      <p className="mt-1 text-sm text-[var(--p-muted)]">{photo.caption}</p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => void setStatus(photo.id, "approved")}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => void setStatus(photo.id, "rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

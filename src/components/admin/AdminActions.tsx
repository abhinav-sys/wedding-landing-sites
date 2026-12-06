"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminActions({
  weddingId,
  mode,
  published,
  paid,
}: {
  weddingId: string;
  mode: "approve-upi" | "manage";
  published?: boolean;
  paid?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function call(path: string) {
    setBusy(true);
    try {
      await fetch(path, { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (mode === "approve-upi") {
    return (
      <button
        type="button"
        disabled={busy}
        className="btn-gold !px-3 !py-2 text-xs"
        onClick={() => void call(`/api/admin/weddings/${weddingId}/approve-upi`)}
      >
        Approve UPI
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {!paid && (
        <button
          type="button"
          disabled={busy}
          className="btn-gold !px-3 !py-2 text-xs"
          onClick={() => void call(`/api/admin/weddings/${weddingId}/mark-paid`)}
        >
          Mark paid
        </button>
      )}
      {paid && (
        <button
          type="button"
          disabled={busy}
          className="btn-ghost !px-3 !py-2 text-xs"
          onClick={() => void call(`/api/admin/weddings/${weddingId}/refund`)}
        >
          Refund
        </button>
      )}
      {published && (
        <button
          type="button"
          disabled={busy}
          className="btn-ghost !px-3 !py-2 text-xs"
          onClick={() => void call(`/api/admin/weddings/${weddingId}/unpublish`)}
        >
          Unpublish
        </button>
      )}
    </div>
  );
}

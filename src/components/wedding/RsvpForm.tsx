"use client";

import { FormEvent, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";
import { whatsappLink } from "@/lib/utils";

export function RsvpForm({
  weddingId,
  slug,
  theme,
  whatsappNumber,
  message,
}: {
  weddingId?: string;
  slug?: string;
  theme: ThemeTokens;
  whatsappNumber?: string;
  message?: string;
}) {
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingId,
          slug,
          name,
          guests,
          phone,
          message: note,
          attending: true,
        }),
      });
      if (!res.ok) throw new Error("fail");
      setStatus("done");
      setName("");
      setGuests(1);
      setPhone("");
      setNote("");
    } catch {
      setStatus("error");
    }
  }

  const wa =
    whatsappNumber &&
    whatsappLink(
      whatsappNumber,
      `RSVP for wedding${slug ? ` (${slug})` : ""} — ${name || "Guest"}, ${guests} guest(s). ${note}`,
    );

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm opacity-70">{message || "Please confirm your presence"}</p>
      <input
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
        style={{ borderColor: `${theme.gold}88`, color: theme.brown }}
      />
      <input
        type="number"
        min={1}
        max={50}
        value={guests}
        onChange={(e) => setGuests(Number(e.target.value) || 1)}
        placeholder="Guests"
        className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
        style={{ borderColor: `${theme.gold}88`, color: theme.brown }}
      />
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone (optional)"
        className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
        style={{ borderColor: `${theme.gold}88`, color: theme.brown }}
      />
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Message (optional)"
        rows={3}
        className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
        style={{ borderColor: `${theme.gold}88`, color: theme.brown }}
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="w-full py-3 text-sm font-medium text-white"
        style={{ background: theme.cta }}
      >
        {status === "saving" ? "Sending…" : "Confirm RSVP"}
      </button>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="block w-full py-3 text-center text-sm font-medium text-white"
          style={{ background: "#25D366" }}
        >
          Send on WhatsApp
        </a>
      )}
      {status === "done" && (
        <p className="text-sm" style={{ color: theme.green }}>
          Thank you — your RSVP is recorded.
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-700">Could not save RSVP. Please try again.</p>
      )}
    </form>
  );
}

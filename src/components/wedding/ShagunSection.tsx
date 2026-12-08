"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ThemeTokens } from "@/lib/themes";
import type { BlessingRecord } from "@/lib/schema";
import { SHAGUN_AMOUNT_CHIPS, androidUpiIntent, isCoupleUpiId, shagunPayUrl } from "@/lib/shagun";

export function ShagunSection({
  weddingId,
  slug,
  theme,
  upiId,
  payeeName,
  note,
  preview,
}: {
  weddingId?: string;
  slug?: string;
  theme: ThemeTokens;
  upiId: string;
  payeeName: string;
  note: string;
  preview?: boolean;
}) {
  const [amount, setAmount] = useState<number | null>(null);
  const [qr, setQr] = useState("");
  const [android, setAndroid] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [amountNote, setAmountNote] = useState("");
  const [blessings, setBlessings] = useState<BlessingRecord[]>([]);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const payUrl = isCoupleUpiId(upiId)
    ? shagunPayUrl({ upiId, payeeName, amountInr: amount })
    : "";

  useEffect(() => {
    setAndroid(/Android/i.test(navigator.userAgent));
  }, []);

  useEffect(() => {
    // Demo / editor preview: skip QR fetch (avoids abort noise on /demo/*).
    if (preview || !payUrl) {
      setQr("");
      return;
    }
    const params = new URLSearchParams({ pa: upiId.trim(), pn: payeeName.trim() || "Shagun" });
    if (amount) params.set("am", String(amount));
    const controller = new AbortController();
    fetch(`/api/shagun-qr?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (json.qrDataUrl) setQr(json.qrDataUrl);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [preview, payUrl, upiId, payeeName, amount]);

  useEffect(() => {
    if (preview || !weddingId || weddingId === "preview") return;
    const params = new URLSearchParams(slug ? { slug } : { weddingId });
    fetch(`/api/blessings?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.blessings)) setBlessings(json.blessings);
      })
      .catch(() => undefined);
  }, [preview, weddingId, slug]);

  async function onBlessing(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    const res = await fetch("/api/blessings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weddingId,
        slug,
        name,
        message,
        sentShagun: sent,
        amountNote: sent ? amountNote : "",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatus(json.error || "Could not save");
      return;
    }
    setBlessings((rows) => [json.blessing, ...rows]);
    setName("");
    setMessage("");
    setAmountNote("");
    setSent(false);
    setStatus("Thank you. Your blessing is on the wall.");
  }

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(upiId.trim());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const field = "w-full border bg-transparent px-3 py-2 text-sm outline-none";

  return (
    <section id="shagun" className="px-4 py-16" style={{ background: theme.accentSoft }}>
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        <div className="border p-6 text-center" style={{ borderColor: `${theme.gold}55`, background: theme.ivory }}>
          <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: theme.gold }}>
            Shagun
          </p>
          <h2 className="mt-2 text-3xl" style={{ fontFamily: theme.fontDisplay, color: theme.brown }}>
            Blessings by UPI
          </h2>
          <p className="mt-3 text-sm leading-relaxed opacity-80">{note}</p>
          <p className="mt-4 font-mono text-sm" style={{ color: theme.brown }}>
            {upiId}
          </p>
          <p className="text-xs opacity-70">{payeeName}</p>
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="Shagun UPI QR" className="mx-auto mt-4 h-52 w-52 bg-white p-2" />
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="border px-3 py-1 text-xs"
              style={{ borderColor: amount === null ? theme.gold : `${theme.gold}55` }}
              onClick={() => setAmount(null)}
            >
              Any amount
            </button>
            {SHAGUN_AMOUNT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="border px-3 py-1 text-xs"
                style={{
                  borderColor: amount === chip ? theme.gold : `${theme.gold}55`,
                  background: amount === chip ? `${theme.gold}22` : "transparent",
                }}
                onClick={() => setAmount(chip)}
              >
                ₹{chip}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="border px-3 py-2 text-xs" style={{ borderColor: theme.gold }} onClick={() => void copyUpi()}>
              {copied ? "UPI copied" : "Copy UPI ID"}
            </button>
            {payUrl && (
              <a
                className="border px-3 py-2 text-xs"
                style={{ borderColor: theme.green, color: theme.green }}
                href={android ? androidUpiIntent(payUrl) : payUrl}
              >
                Open UPI app
              </a>
            )}
          </div>
          <p className="mt-3 text-[11px] opacity-60">This QR pays the couple directly. It is not Kalash checkout.</p>
        </div>

        <div className="border p-6" style={{ borderColor: `${theme.gold}55`, background: `${theme.ivory}ee` }}>
          <h3 className="text-xl" style={{ fontFamily: theme.fontDisplay, color: theme.brown }}>
            Blessings wall
          </h3>
          {preview ? (
            <p className="mt-3 text-sm opacity-70">Guests leave blessings on the live invitation.</p>
          ) : (
            <form onSubmit={onBlessing} className="mt-4 space-y-3">
              <input required className={field} style={{ borderColor: `${theme.gold}88`, color: theme.brown }} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              <textarea required rows={3} className={field} style={{ borderColor: `${theme.gold}88`, color: theme.brown }} placeholder="A blessing" value={message} onChange={(e) => setMessage(e.target.value)} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={sent} onChange={(e) => setSent(e.target.checked)} />
                I sent shagun
              </label>
              {sent && (
                <input className={field} style={{ borderColor: `${theme.gold}88`, color: theme.brown }} placeholder="Amount note, optional (₹501)" value={amountNote} onChange={(e) => setAmountNote(e.target.value)} maxLength={40} />
              )}
              <button type="submit" className="w-full py-3 text-sm text-white" style={{ background: theme.cta }}>
                Leave a blessing
              </button>
              {status && <p className="text-sm">{status}</p>}
            </form>
          )}
          <ul className="mt-5 max-h-72 space-y-3 overflow-auto">
            {blessings.map((row) => (
              <li key={row.id} className="border px-3 py-2 text-sm" style={{ borderColor: `${theme.gold}33` }}>
                <p className="font-medium">{row.name}</p>
                <p className="opacity-80">{row.message}</p>
                {row.sentShagun && (
                  <p className="text-xs" style={{ color: theme.gold }}>
                    Sent shagun{row.amountNote ? ` · ${row.amountNote}` : ""}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

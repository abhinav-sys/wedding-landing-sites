"use client";

import { useEffect, useState } from "react";
import { useInvite } from "@/lib/invite";
import { SHAGUN_AMOUNT_CHIPS, isCoupleUpiId, shagunPayUrl } from "@/lib/shagun";
import { useReveal } from "@/components/effects/useReveal";

export function ShagunBlock() {
  const { wedding, t, preview } = useInvite();
  const ref = useReveal<HTMLElement>();
  const data = wedding.data;
  const [amount, setAmount] = useState<number | null>(null);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  const enabled = Boolean(data.shagunEnabled && data.shagunUpiId);
  const payUrl =
    enabled && isCoupleUpiId(data.shagunUpiId)
      ? shagunPayUrl({
          upiId: data.shagunUpiId,
          payeeName: data.shagunPayeeName || `${data.groomName} & ${data.brideName}`,
          amountInr: amount,
        })
      : "";

  useEffect(() => {
    if (!enabled || preview || !payUrl) {
      setQr("");
      return;
    }
    const params = new URLSearchParams({
      pa: data.shagunUpiId.trim(),
      pn: (data.shagunPayeeName || "Shagun").trim(),
    });
    if (amount) params.set("am", String(amount));
    const controller = new AbortController();
    fetch(`/api/shagun-qr?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (json.qrDataUrl) setQr(json.qrDataUrl);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [amount, data.shagunPayeeName, data.shagunUpiId, enabled, payUrl, preview]);

  if (!enabled) return null;

  return (
    <section
      ref={ref}
      data-section="shagun"
      className="rt-sec relative overflow-hidden text-center"
      style={{ background: "linear-gradient(180deg,#140F3F,#2A1A4E 60%,#4A0E1E)" }}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#FFF2D6]"
            style={{
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              left: `${8 + ((i * 23) % 84)}%`,
              top: `${10 + ((i * 17) % 70)}%`,
              opacity: 0.35 + (i % 5) * 0.1,
            }}
          />
        ))}
      </div>

      <div className="rt-container--narrow relative z-[1]">
        <div className="rt-head">
          <p className="rt-hindi text-[#F2C45A]">{t("rt.shagun.hi")}</p>
          <p className="rt-eyebrow text-[#F2C45A]">{t("rt.shagun.eyebrow")}</p>
          <h2 className="rt-h2 text-[#FFF2D6]" style={{ color: "#FFF2D6" }}>
            {t("rt.shagun.title")}
          </h2>
          {data.shagunNote && (
            <p className="rt-body text-[rgba(255,242,214,.88)]" style={{ color: "rgba(255,242,214,.88)" }}>
              {data.shagunNote}
            </p>
          )}
        </div>

        <div className="rt-arch-card mx-auto p-[var(--rt-card-pad)] text-[var(--kt-ink)]">
          <div className="flex flex-wrap justify-center gap-2">
            {SHAGUN_AMOUNT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="rt-label min-h-[44px] rounded-full px-3.5"
                style={{
                  background: amount === chip ? "#F2C45A" : "#FFF6E5",
                  border: "1px solid rgba(184,128,26,.45)",
                  color: "#4A0E1E",
                }}
                onClick={() => setAmount(chip)}
              >
                ₹{chip.toLocaleString("en-IN")}
              </button>
            ))}
          </div>

          {payUrl && (
            <a href={payUrl} className="rt-pill-primary mx-auto mt-6 flex h-[52px] w-full max-w-[280px]">
              {t("rt.shagun.pay")}
            </a>
          )}

          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qr}
              alt="UPI QR"
              className="mx-auto mt-6 h-[168px] w-[168px] rounded-xl border-2 border-[#B8801A] bg-white p-2"
            />
          ) : (
            <div className="rt-body mx-auto mt-6 flex h-[168px] w-[168px] items-center justify-center rounded-xl border-2 border-[#B8801A] bg-white text-[var(--kt-muted)]">
              QR
            </div>
          )}

          <p className="rt-lead mt-4 text-[var(--kt-maroon-deep)]">
            {data.shagunPayeeName}
          </p>
          <button
            type="button"
            className="rt-body mt-1 inline-flex min-h-[44px] items-center font-medium text-[var(--kt-maroon-deep)]"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(data.shagunUpiId);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              } catch {
                /* ignore */
              }
            }}
          >
            {data.shagunUpiId} {copied ? "✓" : t("rt.shagun.copy")}
            <span className="kt-visually-hidden">{copied ? t("rt.shagun.copied") : ""}</span>
          </button>
          <p className="rt-caption mt-4 text-[var(--kt-muted)]">{t("rt.shagun.fine")}</p>
        </div>
      </div>
    </section>
  );
}

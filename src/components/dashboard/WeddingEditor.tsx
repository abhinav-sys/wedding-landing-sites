"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import browserImageCompression from "browser-image-compression";
import { LivePreview } from "@/components/dashboard/LivePreview";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { PRICE_INR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const STEPS = [
  "Basics",
  "Events",
  "Story & Gallery",
  "Venue & RSVP",
  "Template & Pay",
] as const;

function emptyEvent() {
  return {
    id: `e_${Date.now()}`,
    name: "",
    date: "",
    time: "",
    venue: "",
    mapLink: "",
    dressCode: "",
    description: "",
  };
}

export function WeddingEditor({
  wedding,
  suggestedReferralCode = "",
}: {
  wedding: WeddingRecord;
  suggestedReferralCode?: string;
}) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WeddingData>(wedding.data);
  const [templateId, setTemplateId] = useState<TemplateId>(wedding.templateId);
  const [slug, setSlug] = useState(wedding.slug);
  const [paymentStatus, setPaymentStatus] = useState(wedding.paymentStatus);
  const [published, setPublished] = useState(wedding.published);
  const [plan, setPlan] = useState(wedding.plan);
  const [utr, setUtr] = useState("");
  const referralCode = useMemo(
    () => (wedding.referralCode || suggestedReferralCode || "").trim().toUpperCase(),
    [wedding.referralCode, suggestedReferralCode],
  );
  const [qr, setQr] = useState<string | null>(null);
  const [testOpen, setTestOpen] = useState(false);
  const [testOrderId, setTestOrderId] = useState("");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [message, setMessage] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [, startTransition] = useTransition();

  const patch = useCallback(
    async (body: Record<string, unknown>) => {
      setSaveState("saving");
      try {
        const res = await fetch(`/api/weddings/${wedding.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Save failed");
        setPaymentStatus(json.wedding.paymentStatus);
        setPublished(json.wedding.published);
        setPlan(json.wedding.plan);
        setSaveState("saved");
      } catch (e) {
        setSaveState("error");
        setMessage(e instanceof Error ? e.message : "Save failed");
      }
    },
    [wedding.id],
  );

  useEffect(() => {
    const t = setTimeout(() => {
      startTransition(() => {
        void patch({ data, templateId, slug });
      });
    }, 450);
    return () => clearTimeout(t);
  }, [data, templateId, slug, patch]);

  function update<K extends keyof WeddingData>(key: K, value: WeddingData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function uploadImage(file: File, as: "hero" | "gallery") {
    const compressed = await browserImageCompression(file, {
      maxSizeMB: 0.7,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    });
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.readAsDataURL(compressed);
    });
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataUrl, filename: compressed.name || file.name }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Upload failed");
    if (as === "hero") update("heroPhotoUrl", json.url);
    else {
      setData((d) => ({
        ...d,
        gallery: [
          ...d.gallery,
          { id: `g_${Date.now()}`, url: json.url, caption: "" },
        ],
      }));
    }
  }

  useEffect(() => {
    if (step !== 4) return;
    void fetch("/api/payments/upi-qr")
      .then((res) => res.json())
      .then((json) => {
        if (json.qrDataUrl) setQr(json.qrDataUrl);
      })
      .catch(() => setQr(null));
  }, [step]);

  async function markPublished(text: string) {
    setPaymentStatus("paid");
    setPublished(true);
    setMessage(text);
    setTestOpen(false);
  }

  async function payRazorpay() {
    setMessage("");
    const res = await fetch(`/api/weddings/${wedding.id}/pay/razorpay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referralCode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || "Payment init failed");
      return;
    }
    if (json.alreadyPaid) {
      await markPublished("This site is already paid.");
      return;
    }
    if (json.testMode) {
      setTestOrderId(json.order?.id || "");
      setTestOpen(true);
      return;
    }
    const ready = await loadRazorpayScript();
    if (!ready || !window.Razorpay) {
      setMessage("Could not load Razorpay Checkout. Check your connection and try again.");
      return;
    }
    const checkout = new window.Razorpay({
      key: json.keyId,
      amount: json.order.amount,
      currency: json.order.currency || "INR",
      name: "Kalash",
      description: "Wedding website · ₹999",
      order_id: json.order.id,
      theme: { color: "#C5A059" },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verify = await fetch(`/api/weddings/${wedding.id}/pay/razorpay/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(response),
        });
        const verified = await verify.json();
        if (!verify.ok) {
          setMessage(verified.error || "Payment could not be verified");
          return;
        }
        await markPublished("Paid and published. A receipt is emailed when Resend is configured.");
      },
      modal: {
        ondismiss: () => setMessage("Checkout closed before payment."),
      },
    });
    checkout.open();
  }

  async function confirmTestPayment() {
    const res = await fetch(`/api/weddings/${wedding.id}/pay/razorpay/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ test: true, razorpay_order_id: testOrderId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || "Test payment failed");
      return;
    }
    await markPublished("Test checkout complete — site is paid and published.");
  }

  async function submitUtr() {
    const res = await fetch(`/api/weddings/${wedding.id}/pay/upi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ utr, referralCode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || "UTR submit failed");
      return;
    }
    setPaymentStatus("upi_pending");
    setMessage("UTR submitted — waiting for Abhinav to approve.");
  }

  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "abhinav@upi";
  const field = "dash-input !min-h-[42px] !text-sm";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)]">
      <div className="dash-card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="dash-eyebrow">Editor</p>
            <h1 className="dash-h1 !text-3xl">
              {data.groomName} & {data.brideName}
            </h1>
            <p className="mt-1 text-xs text-kt-muted">
              /w/{slug} · {paymentStatus}
              {published ? " · published" : ""} · {saveState}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/w/${slug}`} className="dash-btn-ghost !min-h-9 !px-3 !text-xs" target="_blank">
              Open live
            </Link>
            <Link
              href={`/dashboard/${wedding.id}/rsvps`}
              className="dash-btn-ghost !min-h-9 !px-3 !text-xs"
            >
              RSVPs
            </Link>
            <Link
              href={`/dashboard/${wedding.id}/wall`}
              className="dash-btn-ghost !min-h-9 !px-3 !text-xs"
            >
              Shagun & photos
            </Link>
            <button
              type="button"
              className="dash-btn-gold !min-h-9 !px-3 !text-xs lg:hidden"
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? "Hide preview" : "Preview"}
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              className={`min-h-[44px] rounded-kt-pill px-3 py-1.5 text-xs font-semibold tracking-wide ${
                step === i
                  ? "bg-kt-maroon text-kt-on-dark"
                  : "border border-kt-gold/35 text-kt-maroon"
              }`}
            >
              {i + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={field} value={data.groomName} onChange={(e) => update("groomName", e.target.value)} placeholder="Groom name" />
            <input className={field} value={data.brideName} onChange={(e) => update("brideName", e.target.value)} placeholder="Bride name" />
            <input className={field} value={data.groomParents} onChange={(e) => update("groomParents", e.target.value)} placeholder="Groom parents" />
            <input className={field} value={data.brideParents} onChange={(e) => update("brideParents", e.target.value)} placeholder="Bride parents" />
            <input className={field} type="datetime-local" value={data.weddingDate.slice(0, 16)} onChange={(e) => update("weddingDate", new Date(e.target.value).toISOString())} />
            <input className={field} value={data.weddingTime} onChange={(e) => update("weddingTime", e.target.value)} placeholder="Time e.g. 6:30 PM" />
            <input className={`${field} sm:col-span-2`} value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="URL slug" />
            <textarea className={`${field} sm:col-span-2`} rows={2} value={data.invitationLine} onChange={(e) => update("invitationLine", e.target.value)} placeholder="Invitation line" />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            {data.events.map((ev, idx) => (
              <div key={ev.id} className="grid gap-2 border border-gold/15 p-3 sm:grid-cols-2">
                <input className={field} value={ev.name} placeholder="Event name" onChange={(e) => {
                  const events = [...data.events];
                  events[idx] = { ...ev, name: e.target.value };
                  update("events", events);
                }} />
                <input className={field} value={ev.date} placeholder="Date" onChange={(e) => {
                  const events = [...data.events];
                  events[idx] = { ...ev, date: e.target.value };
                  update("events", events);
                }} />
                <input className={field} value={ev.time} placeholder="Time" onChange={(e) => {
                  const events = [...data.events];
                  events[idx] = { ...ev, time: e.target.value };
                  update("events", events);
                }} />
                <input className={field} value={ev.venue} placeholder="Venue" onChange={(e) => {
                  const events = [...data.events];
                  events[idx] = { ...ev, venue: e.target.value };
                  update("events", events);
                }} />
                <input className={field} value={ev.dressCode} placeholder="Dress code" onChange={(e) => {
                  const events = [...data.events];
                  events[idx] = { ...ev, dressCode: e.target.value };
                  update("events", events);
                }} />
                <button type="button" className="text-left text-xs text-red-300" onClick={() => update("events", data.events.filter((x) => x.id !== ev.id))}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn-ghost" onClick={() => update("events", [...data.events, emptyEvent()])}>
              Add event
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <textarea className={field} rows={3} value={data.coupleBio} onChange={(e) => update("coupleBio", e.target.value)} placeholder="Couple bio" />
            <textarea className={field} rows={3} value={data.loveStory} onChange={(e) => update("loveStory", e.target.value)} placeholder="Love story" />
            <textarea className={field} rows={2} value={data.tagline} onChange={(e) => update("tagline", e.target.value)} placeholder="Tagline" />
            <label className="block text-xs text-gold-soft/70">
              Hero photo
              <input type="file" accept="image/*" className="mt-1 block w-full text-sm" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadImage(f, "hero").catch((err) => setMessage(String(err)));
              }} />
            </label>
            <label className="block text-xs text-gold-soft/70">
              Gallery photo
              <input type="file" accept="image/*" className="mt-1 block w-full text-sm" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadImage(f, "gallery").catch((err) => setMessage(String(err)));
              }} />
            </label>
            <p className="text-xs text-gold-soft/60">{data.gallery.length} gallery images</p>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={field} value={data.venueName} onChange={(e) => update("venueName", e.target.value)} placeholder="Venue name" />
            <input className={field} value={data.venueAddress} onChange={(e) => update("venueAddress", e.target.value)} placeholder="Venue address" />
            <input className={`${field} sm:col-span-2`} value={data.mapEmbedUrl} onChange={(e) => update("mapEmbedUrl", e.target.value)} placeholder="Google Maps embed URL" />
            <input className={`${field} sm:col-span-2`} value={data.mapLink} onChange={(e) => update("mapLink", e.target.value)} placeholder="Google Maps link" />
            <input className={field} value={data.whatsappNumber} onChange={(e) => update("whatsappNumber", e.target.value)} placeholder="WhatsApp number" />
            <input className={field} value={data.rsvpMessage} onChange={(e) => update("rsvpMessage", e.target.value)} placeholder="RSVP message" />
            <label className="flex items-center gap-2 text-sm text-gold-soft">
              <input type="checkbox" checked={data.rsvpEnabled} onChange={(e) => update("rsvpEnabled", e.target.checked)} />
              RSVP enabled
            </label>
            <label className="flex items-center gap-2 text-sm text-gold-soft">
              <input type="checkbox" checked={data.shagunEnabled} onChange={(e) => update("shagunEnabled", e.target.checked)} />
              Shagun page
            </label>
            <label className="flex items-center gap-2 text-sm text-gold-soft">
              <input type="checkbox" checked={data.photoWallEnabled} onChange={(e) => update("photoWallEnabled", e.target.checked)} />
              Guest photo wall
            </label>
            <input className={field} value={data.shagunUpiId} onChange={(e) => update("shagunUpiId", e.target.value.trim())} placeholder="Couple UPI ID (name@bank)" />
            <input className={field} value={data.shagunPayeeName} onChange={(e) => update("shagunPayeeName", e.target.value)} placeholder="Name on the UPI account" />
            <textarea className={`${field} sm:col-span-2`} rows={2} value={data.shagunNote} onChange={(e) => update("shagunNote", e.target.value)} placeholder="Shagun note" />
            <div className="sm:col-span-2 space-y-2">
              <p className="text-xs text-gold-soft/70">FAQ</p>
              {data.faqs.map((faq, idx) => (
                <div key={faq.id} className="grid gap-2 sm:grid-cols-2">
                  <input className={field} value={faq.question} placeholder="Question" onChange={(e) => {
                    const faqs = [...data.faqs];
                    faqs[idx] = { ...faq, question: e.target.value };
                    update("faqs", faqs);
                  }} />
                  <input className={field} value={faq.answer} placeholder="Answer" onChange={(e) => {
                    const faqs = [...data.faqs];
                    faqs[idx] = { ...faq, answer: e.target.value };
                    update("faqs", faqs);
                  }} />
                </div>
              ))}
              <button
                type="button"
                className="btn-ghost !py-2 text-xs"
                onClick={() =>
                  update("faqs", [
                    ...data.faqs,
                    { id: `f_${Date.now()}`, question: "", answer: "" },
                  ])
                }
              >
                Add FAQ
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="grid gap-2 sm:grid-cols-2">
              {LISTED_TEMPLATE_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  className={`border px-3 py-3 text-left ${
                    templateId === t.id ? "border-gold bg-gold/10" : "border-gold/20"
                  }`}
                >
                  <span className="font-cormorant text-lg text-ivory">{t.name}</span>
                  <p className="text-xs text-gold-soft/60">{t.blurb}</p>
                </button>
              ))}
            </div>

            <div className="border border-gold/20 p-4">
              <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
                Pay ₹{PRICE_INR} once
              </p>
              <p className="mt-2 text-xs text-kt-muted">
                Plan on file: {plan}. Every site is ₹{PRICE_INR}.
              </p>
              {referralCode && (
                <p className="mt-3 rounded-kt-md border border-kt-gold/35 bg-kt-peach/30 px-3 py-2 text-sm text-kt-maroon-deep">
                  Referral applied ✓ <span className="font-mono">{referralCode}</span>
                </p>
              )}
              <button type="button" className="dash-btn-gold mt-4" onClick={() => void payRazorpay()}>
                Pay ₹{PRICE_INR} with Razorpay
              </button>
              {testOpen && (
                <div className="mt-4 rounded-kt-md border border-kt-gold/35 bg-kt-cream p-4">
                  <p className="text-sm text-kt-ink">Razorpay test checkout</p>
                  <p className="mt-1 text-xs text-kt-muted">
                    No Razorpay keys are configured, so this local popup uses the same paid-and-publish path as a real payment.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="dash-btn-gold !min-h-9 !text-xs" onClick={() => void confirmTestPayment()}>
                      Pay ₹{PRICE_INR}
                    </button>
                    <button type="button" className="dash-btn-ghost !min-h-9 !text-xs" onClick={() => setTestOpen(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <div className="mt-5 border-t border-kt-gold/20 pt-4">
                <p className="text-sm font-semibold text-kt-maroon">Manual UPI</p>
                <p className="mt-1 font-mono text-kt-ink">{upiId}</p>
                {qr && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt="UPI QR code" className="mt-3 h-40 w-40 bg-white p-2" />
                )}
                <p className="mt-1 text-xs text-kt-muted">
                  Pay ₹{PRICE_INR} and paste the UTR. Abhinav approves it in Admin.
                </p>
                <div className="mt-3 flex gap-2">
                  <input className={field} value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="UTR / reference" />
                  <button type="button" className="dash-btn-ghost" onClick={() => void submitUtr()}>
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {message && <p className="mt-4 text-sm text-kt-muted">{message}</p>}

        <div className="mt-6 flex justify-between">
          <button type="button" className="dash-btn-ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </button>
          <button
            type="button"
            className="dash-btn-primary"
            disabled={step === STEPS.length - 1}
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          >
            Next
          </button>
        </div>
      </div>

      <div className={`${showPreview ? "block" : "hidden"} lg:block`}>
        <div className="sticky top-4 h-[80vh]">
          <LivePreview
            data={data}
            templateId={templateId}
            paymentStatus={paymentStatus}
            slug={slug}
          />
        </div>
      </div>
    </div>
  );
}

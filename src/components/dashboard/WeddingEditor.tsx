"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import browserImageCompression from "browser-image-compression";
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { LivePreview } from "@/components/dashboard/LivePreview";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Tabs,
  Textarea,
  Toast,
} from "@/components/ui";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { coupleDisplayName, getSiteHost, PRICE_INR } from "@/lib/utils";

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
  { id: "0", label: "Basics" },
  { id: "1", label: "Events" },
  { id: "2", label: "Story & Photos" },
  { id: "3", label: "Venue & RSVP" },
  { id: "4", label: "Publish" },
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

function AiTextareaField({
  id,
  label,
  rows,
  value,
  placeholder,
  busy,
  disabled,
  onChange,
  onGenerate,
}: {
  id: string;
  label: string;
  rows: number;
  value: string;
  placeholder: string;
  busy: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onGenerate: () => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-[var(--p-ink)]">
          {label}
        </label>
        <button
          type="button"
          disabled={disabled}
          onClick={onGenerate}
          className="inline-flex items-center gap-1 rounded-[var(--p-r-sm)] px-2 py-1 text-xs font-medium text-[var(--p-accent)] transition hover:bg-[var(--p-accent-soft)] disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
          )}
          Write with AI
        </button>
      </div>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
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
  const [aiBusyField, setAiBusyField] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [siteHost, setSiteHost] = useState("kalash.kalash-weddings.workers.dev");
  const didMountRef = useRef(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setSiteHost(getSiteHost());
  }, []);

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
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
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

  async function generateWithAi(
    task: "invitationLine" | "coupleBio" | "loveStory" | "tagline",
  ) {
    setAiBusyField(task);
    setMessage("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task,
          groomName: data.groomName,
          brideName: data.brideName,
          groomParents: data.groomParents,
          brideParents: data.brideParents,
          weddingDate: data.weddingDate,
          venueName: data.venueName,
          venueAddress: data.venueAddress,
          language: data.language,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        text?: string;
        model?: string;
        routedVia?: string | null;
        error?: string;
      };
      if (!res.ok || !json.text) {
        throw new Error(json.error || "Could not generate copy");
      }
      update(task, json.text);
      const via = json.routedVia || json.model;
      setMessage(via ? `Drafted with AI (${via})` : "Drafted with AI");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "AI generation failed");
    } finally {
      setAiBusyField(null);
    }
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
      description: `Wedding website · ₹${PRICE_INR}`,
      order_id: json.order.id,
      theme: { color: "#7A1F2B" },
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
    setMessage("UTR submitted — waiting for admin approval.");
  }

  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "abhinav@upi";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
      {/* Left: Editor Form */}
      <div className="space-y-4">
        <Card variant="default" padding="lg">
          {/* Header & Quick Links */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--p-border)] pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="product-eyebrow">Invite Editor</p>
                <Badge tone={published && paymentStatus === "paid" ? "success" : "gold"}>
                  {published && paymentStatus === "paid" ? "Live" : paymentStatus}
                </Badge>
              </div>
              <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-[var(--p-ink)] sm:text-3xl">
                {coupleDisplayName(data)}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--p-muted)]">/w/{slug}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button href={`/w/${slug}`} external variant="secondary" size="sm">
                Open live
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </Button>
              <Button href={`/dashboard/${wedding.id}/rsvps`} variant="ghost" size="sm">
                RSVPs
              </Button>
              <Button href={`/dashboard/${wedding.id}/wall`} variant="ghost" size="sm">
                Wall
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="lg:hidden"
                onClick={() => setShowPreview((v) => !v)}
              >
                {showPreview ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden />
                    Hide preview
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden />
                    Preview
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Step progress bar */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-[var(--p-muted)]">
              <span>
                Step {step + 1} of {STEPS.length}: <strong className="text-[var(--p-ink)]">{STEPS[step].label}</strong>
              </span>
              <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--p-surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--p-accent)] transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
            <div className="mt-4 overflow-x-auto pb-1">
              <Tabs
                items={STEPS.map((s) => ({ id: s.id, label: s.label }))}
                value={String(step)}
                onChange={(v) => setStep(Number(v))}
              />
            </div>
          </div>

          {/* Step 0: Basics */}
          {step === 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input
                label="Groom name"
                value={data.groomName}
                onChange={(e) => update("groomName", e.target.value)}
                placeholder="Vihaan"
              />
              <Input
                label="Bride name"
                value={data.brideName}
                onChange={(e) => update("brideName", e.target.value)}
                placeholder="Ananya"
              />
              <Input
                label="Groom's parents"
                value={data.groomParents}
                onChange={(e) => update("groomParents", e.target.value)}
                placeholder="Smt. Meera & Shri Rajesh Sharma"
              />
              <Input
                label="Bride's parents"
                value={data.brideParents}
                onChange={(e) => update("brideParents", e.target.value)}
                placeholder="Smt. Kavita & Shri Anil Mehta"
              />
              <Input
                label="Wedding date & time"
                type="datetime-local"
                value={data.weddingDate.slice(0, 16)}
                onChange={(e) => update("weddingDate", new Date(e.target.value).toISOString())}
              />
              <Input
                label="Ceremony time label"
                value={data.weddingTime}
                onChange={(e) => update("weddingTime", e.target.value)}
                placeholder="6:30 PM onwards"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Custom URL slug"
                  value={slug}
                  hint={`Your invite will live at ${siteHost}/w/${slug}`}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  placeholder="vihaan-ananya"
                />
              </div>
              <div className="sm:col-span-2">
                <AiTextareaField
                  id="textarea-invitation-line"
                  label="Invitation line"
                  rows={2}
                  value={data.invitationLine}
                  placeholder="Together with our families, we joyfully invite you…"
                  busy={aiBusyField === "invitationLine"}
                  disabled={aiBusyField !== null}
                  onChange={(v) => update("invitationLine", v)}
                  onGenerate={() => void generateWithAi("invitationLine")}
                />
              </div>
            </div>
          )}

          {/* Step 1: Events */}
          {step === 1 && (
            <div className="mt-6 space-y-4">
              {data.events.map((ev, idx) => (
                <Card key={ev.id} variant="subtle" padding="md">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--p-ink)]">
                      {ev.name || `Event ${idx + 1}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => update("events", data.events.filter((x) => x.id !== ev.id))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--p-danger)] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      Remove
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Event name"
                      value={ev.name}
                      placeholder="Haldi / Sangeet / Pheras"
                      onChange={(e) => {
                        const events = [...data.events];
                        events[idx] = { ...ev, name: e.target.value };
                        update("events", events);
                      }}
                    />
                    <Input
                      label="Date"
                      value={ev.date}
                      placeholder="14 February 2027"
                      onChange={(e) => {
                        const events = [...data.events];
                        events[idx] = { ...ev, date: e.target.value };
                        update("events", events);
                      }}
                    />
                    <Input
                      label="Time"
                      value={ev.time}
                      placeholder="7:30 PM"
                      onChange={(e) => {
                        const events = [...data.events];
                        events[idx] = { ...ev, time: e.target.value };
                        update("events", events);
                      }}
                    />
                    <Input
                      label="Venue"
                      value={ev.venue}
                      placeholder="Mandap Courtyard"
                      onChange={(e) => {
                        const events = [...data.events];
                        events[idx] = { ...ev, venue: e.target.value };
                        update("events", events);
                      }}
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label="Dress code"
                        value={ev.dressCode}
                        placeholder="Festive Indian · Marigold yellows"
                        onChange={(e) => {
                          const events = [...data.events];
                          events[idx] = { ...ev, dressCode: e.target.value };
                          update("events", events);
                        }}
                      />
                    </div>
                  </div>
                </Card>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => update("events", [...data.events, emptyEvent()])}
              >
                <Plus className="h-4 w-4" aria-hidden />
                Add event
              </Button>
            </div>
          )}

          {/* Step 2: Story & Photos */}
          {step === 2 && (
            <div className="mt-6 space-y-4">
              <AiTextareaField
                id="textarea-couple-bio"
                label="Couple bio"
                rows={3}
                value={data.coupleBio}
                placeholder="A short note about the two of you"
                busy={aiBusyField === "coupleBio"}
                disabled={aiBusyField !== null}
                onChange={(v) => update("coupleBio", v)}
                onGenerate={() => void generateWithAi("coupleBio")}
              />
              <AiTextareaField
                id="textarea-our-story"
                label="Our story"
                rows={3}
                value={data.loveStory}
                placeholder="How you met and your journey together"
                busy={aiBusyField === "loveStory"}
                disabled={aiBusyField !== null}
                onChange={(v) => update("loveStory", v)}
                onGenerate={() => void generateWithAi("loveStory")}
              />
              <AiTextareaField
                id="textarea-tagline"
                label="Tagline"
                rows={2}
                value={data.tagline}
                placeholder="Two families, one celebration"
                busy={aiBusyField === "tagline"}
                disabled={aiBusyField !== null}
                onChange={(v) => update("tagline", v)}
                onGenerate={() => void generateWithAi("tagline")}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Card variant="subtle" padding="sm">
                  <label className="block text-sm font-medium text-[var(--p-ink)]">
                    Hero portrait
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 block w-full text-xs text-[var(--p-muted)] file:mr-3 file:rounded-[8px] file:border file:border-[var(--p-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--p-ink)]"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadImage(f, "hero").catch((err) => setMessage(String(err)));
                      }}
                    />
                  </label>
                </Card>
                <Card variant="subtle" padding="sm">
                  <label className="block text-sm font-medium text-[var(--p-ink)]">
                    Add gallery photo ({data.gallery.length} added)
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 block w-full text-xs text-[var(--p-muted)] file:mr-3 file:rounded-[8px] file:border file:border-[var(--p-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--p-ink)]"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadImage(f, "gallery").catch((err) => setMessage(String(err)));
                      }}
                    />
                  </label>
                </Card>
              </div>
            </div>
          )}

          {/* Step 3: Venue & RSVP */}
          {step === 3 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input
                label="Venue name"
                value={data.venueName}
                onChange={(e) => update("venueName", e.target.value)}
                placeholder="Amer Heritage Haveli"
              />
              <Input
                label="Venue address"
                value={data.venueAddress}
                onChange={(e) => update("venueAddress", e.target.value)}
                placeholder="Jaipur, Rajasthan"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Google Maps embed URL"
                  value={data.mapEmbedUrl}
                  onChange={(e) => update("mapEmbedUrl", e.target.value)}
                  placeholder="https://www.google.com/maps/embed?..."
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Google Maps directions link"
                  value={data.mapLink}
                  onChange={(e) => update("mapLink", e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                />
              </div>
              <Input
                label="WhatsApp contact number"
                value={data.whatsappNumber}
                onChange={(e) => update("whatsappNumber", e.target.value)}
                placeholder="+91 98..."
              />
              <Input
                label="RSVP prompt message"
                value={data.rsvpMessage}
                onChange={(e) => update("rsvpMessage", e.target.value)}
                placeholder="Kindly confirm by 1 February"
              />

              <div className="sm:col-span-2 flex flex-wrap gap-5 rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] px-4 py-3">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.rsvpEnabled}
                    onChange={(e) => update("rsvpEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  RSVP enabled
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.shagunEnabled}
                    onChange={(e) => update("shagunEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  Shagun section
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.photoWallEnabled}
                    onChange={(e) => update("photoWallEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  Guest photo wall
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.storyEnabled}
                    onChange={(e) => update("storyEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  Our Story section
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.eventsEnabled}
                    onChange={(e) => update("eventsEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  Events section
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--p-ink)]">
                  <input
                    type="checkbox"
                    checked={data.countdownEnabled}
                    onChange={(e) => update("countdownEnabled", e.target.checked)}
                    className="h-4 w-4 accent-[var(--p-accent)]"
                  />
                  Countdown section
                </label>
              </div>

              <Input
                label="Couple UPI ID (for Shagun)"
                value={data.shagunUpiId}
                onChange={(e) => update("shagunUpiId", e.target.value.trim())}
                placeholder="name@bank"
              />
              <Input
                label="UPI payee name"
                value={data.shagunPayeeName}
                onChange={(e) => update("shagunPayeeName", e.target.value)}
                placeholder="Ananya Sharma"
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Shagun note"
                  rows={2}
                  value={data.shagunNote}
                  onChange={(e) => update("shagunNote", e.target.value)}
                  placeholder="Your presence is the real gift…"
                />
              </div>

              <div className="sm:col-span-2 space-y-3 border-t border-[var(--p-border)] pt-4">
                <p className="text-sm font-semibold text-[var(--p-ink)]">Guest FAQs</p>
                {data.faqs.map((faq, idx) => (
                  <div key={faq.id} className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={faq.question}
                      placeholder="Question"
                      onChange={(e) => {
                        const faqs = [...data.faqs];
                        faqs[idx] = { ...faq, question: e.target.value };
                        update("faqs", faqs);
                      }}
                    />
                    <Input
                      value={faq.answer}
                      placeholder="Answer"
                      onChange={(e) => {
                        const faqs = [...data.faqs];
                        faqs[idx] = { ...faq, answer: e.target.value };
                        update("faqs", faqs);
                      }}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    update("faqs", [
                      ...data.faqs,
                      { id: `f_${Date.now()}`, question: "", answer: "" },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Add FAQ
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Template & Publish */}
          {step === 4 && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3">
                {LISTED_TEMPLATE_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplateId(t.id)}
                    className={`flex items-center justify-between rounded-[var(--p-r-md)] border p-4 text-left transition ${
                      templateId === t.id
                        ? "border-[var(--p-accent)] bg-[var(--p-accent-soft)]"
                        : "border-[var(--p-border)] bg-[var(--p-surface)] hover:bg-[var(--p-surface-subtle)]"
                    }`}
                  >
                    <div>
                      <p className="font-serif text-lg font-semibold text-[var(--p-ink)]">
                        {t.name}
                      </p>
                      <p className="text-xs text-[var(--p-muted)]">{t.blurb}</p>
                    </div>
                    {templateId === t.id && (
                      <Badge tone="accent">Selected</Badge>
                    )}
                  </button>
                ))}
              </div>

              <Card variant="subtle" padding="md">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="product-eyebrow">Publish your site</p>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--p-ink)]">
                      ₹{PRICE_INR} — GST included
                    </h2>
                    <p className="text-xs text-[var(--p-muted)]">
                      Current plan: {plan} · Site stays live for 1 year · Removes watermark.
                    </p>
                  </div>
                </div>

                {referralCode && (
                  <div className="mt-3">
                    <Toast tone="success" message={`Referral applied: ${referralCode}`} />
                  </div>
                )}

                <div className="mt-4">
                  <Button type="button" variant="primary" size="lg" onClick={() => void payRazorpay()}>
                    Pay ₹{PRICE_INR} with Razorpay
                  </Button>
                </div>

                <div className="mt-6 border-t border-[var(--p-border)] pt-4">
                  <p className="text-sm font-semibold text-[var(--p-ink)]">Manual UPI</p>
                  <p className="mt-1 font-mono text-sm text-[var(--p-ink-secondary)]">{upiId}</p>
                  {qr && (
                    <Image
                      src={qr}
                      alt="UPI QR code"
                      width={160}
                      height={160}
                      unoptimized
                      className="mt-3 h-40 w-40 rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-white p-2"
                    />
                  )}
                  <p className="mt-2 text-xs text-[var(--p-muted)]">
                    Pay ₹{PRICE_INR} (GST included) and paste your UTR reference below.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <div className="flex-1 min-w-[180px]">
                      <Input
                        value={utr}
                        onChange={(e) => setUtr(e.target.value)}
                        placeholder="UTR / reference number"
                      />
                    </div>
                    <Button type="button" variant="secondary" size="md" onClick={() => void submitUtr()}>
                      Submit UTR
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {message && (
            <div className="mt-4">
              <Toast tone="info" message={message} onDismiss={() => setMessage("")} />
            </div>
          )}
        </Card>

        {/* Sticky Save & Step Navigation Bar */}
        <div className="sticky bottom-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[var(--p-r-md)] border border-[var(--p-border-strong)] bg-[var(--p-surface)] px-4 py-3 shadow-[var(--p-shadow-md)] lg:bottom-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--p-muted)]">
            {saveState === "saving" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--p-accent)]" aria-hidden />
                <span>Saving changes…</span>
              </>
            ) : saveState === "error" ? (
              <button
                type="button"
                onClick={() => void patch({ data, templateId, slug })}
                className="inline-flex items-center gap-1 text-[var(--p-danger)] underline"
              >
                <Save className="h-3.5 w-3.5" aria-hidden />
                Save failed — retry
              </button>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--p-success)]" aria-hidden />
                <span>All changes saved</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={step === STEPS.length - 1}
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Next step
            </Button>
          </div>
        </div>
      </div>

      {/* Right: Live Preview Panel */}
      <div className={`${showPreview ? "block" : "hidden"} lg:block`}>
        <div className="sticky top-6 h-[calc(100vh-4rem)] min-h-[540px] overflow-hidden rounded-[var(--p-r-lg)] border border-[var(--p-border)] bg-[var(--p-surface)] shadow-[var(--p-shadow-md)]">
          <LivePreview
            data={data}
            templateId={templateId}
            paymentStatus={paymentStatus}
            slug={slug}
          />
        </div>
      </div>

      <Modal
        open={testOpen}
        onClose={() => setTestOpen(false)}
        title="Razorpay test checkout"
        description="Local test mode — runs the same paid-and-publish flow as a live payment."
      >
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="md" onClick={() => setTestOpen(false)}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="md" onClick={() => void confirmTestPayment()}>
            Pay ₹{PRICE_INR}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

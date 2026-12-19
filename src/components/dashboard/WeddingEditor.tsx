"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import browserImageCompression from "browser-image-compression";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileImage,
  Loader2,
  MessageCircle,
  Phone,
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
import type { CardImportPatch } from "@/lib/card-import";
import {
  supportPhoneDisplay,
  upiId as getUpiId,
  upiPayeeName,
  whatsAppDigits,
} from "@/lib/business";
import type { StorefrontTemplate } from "@/lib/pricing";
import { NO_REFERRAL_UPTO_PAISE } from "@/lib/referral";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { coupleDisplayName, getSiteHost, whatsappLink } from "@/lib/utils";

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
  templates,
}: {
  templates: StorefrontTemplate[];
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
  const [utr, setUtr] = useState(wedding.utr || "");
  const referralCode = useMemo(
    () => (wedding.referralCode || suggestedReferralCode || "").trim().toUpperCase(),
    [wedding.referralCode, suggestedReferralCode],
  );
  const [upiCopied, setUpiCopied] = useState(false);
  // What this wedding owes, from the server. Null while loading.
  const [quote, setQuote] = useState<{ amountInr: number; payUrl: string } | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [message, setMessage] = useState("");
  const [aiBusyField, setAiBusyField] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardPreviewUrl, setCardPreviewUrl] = useState(wedding.data.cardImageUrl || "");
  const [cardImageDataUrl, setCardImageDataUrl] = useState("");
  const [cardText, setCardText] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardNote, setCardNote] = useState("");
  const [cardPatch, setCardPatch] = useState<CardImportPatch | null>(null);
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
        setSavedCount((n) => n + 1);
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

  // Re-price after every save, so a change of design shows its new price.
  useEffect(() => {
    let cancelled = false;
    setQuote(null);
    void fetch(`/api/weddings/${wedding.id}/pay/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referralCode }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json.ok) setQuote(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [wedding.id, referralCode, savedCount]);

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

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(upiId);
      setUpiCopied(true);
      setTimeout(() => setUpiCopied(false), 2000);
    } catch {
      setMessage(`UPI ID: ${upiId}`);
    }
  }

  async function submitUtr() {
    setSubmittingUtr(true);
    setMessage("");
    try {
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
      setMessage(
        `UTR submitted for verification. For instant activation, WhatsApp your payment screenshot to ${supportPhoneDisplay}.`,
      );
    } finally {
      setSubmittingUtr(false);
    }
  }

  async function handleCardFileChange(file: File) {
    setCardNote("");
    try {
      const compressed = await browserImageCompression(file, {
        maxSizeMB: 0.9,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
      });
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCardImageDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(compressed);

      const form = new FormData();
      form.append("file", compressed, file.name);
      form.append("weddingId", wedding.id);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (res.ok && json.url) {
        setCardPreviewUrl(json.url);
        update("cardImageUrl", json.url);
        setCardNote("Card image saved to this wedding.");
      }
    } catch (err) {
      setCardNote(err instanceof Error ? err.message : "Could not upload card image");
    }
  }

  async function runCardImport() {
    setCardBusy(true);
    setCardNote("");
    try {
      const res = await fetch("/api/import-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardText,
          imageDataUrl: cardImageDataUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");
      if (json.patch) {
        setCardPatch(json.patch);
        setCardNote("Extracted details ready below — review and click Apply to Invitation.");
      } else {
        setCardPatch(null);
        setCardNote(
          json.message ||
            "Card uploaded. Paste the text from the card below to auto-fill all fields.",
        );
      }
    } catch (err) {
      setCardNote(err instanceof Error ? err.message : "Could not extract card details");
    } finally {
      setCardBusy(false);
    }
  }

  function applyCardPatch() {
    if (!cardPatch) return;
    setData((prev) => ({
      ...prev,
      ...cardPatch,
      cardImageUrl: cardPreviewUrl || prev.cardImageUrl,
      events: cardPatch.events && cardPatch.events.length > 0 ? cardPatch.events : prev.events,
    }));
    setCardModalOpen(false);
    setMessage("Imported wedding details from card.");
  }

  const upiId = getUpiId();
  const payeeName = upiPayeeName();
  const upiPayUrl = quote?.payUrl;
  const price = quote ? `₹${quote.amountInr}` : "…";
  const waConfirmHref = whatsappLink(
    whatsAppDigits(),
    `Hi Abhinav! I have paid ${price} via Google Pay/UPI for my wedding site (${coupleDisplayName(data)} — /w/${slug}).${utr ? ` UTR: ${utr}` : ""} Please activate access.`,
  );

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
                variant="secondary"
                size="sm"
                onClick={() => setCardModalOpen(true)}
              >
                <FileImage className="h-3.5 w-3.5 text-[var(--p-accent)]" aria-hidden />
                Import from Card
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
                  <div className="mt-3">
                    <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-[var(--p-muted)]">
                      Example hero portraits
                    </p>
                    <div className="flex gap-1.5">
                      {[
                        { id: "photo-1769776820288-6323be041a1f", label: "Traditional" },
                        { id: "photo-1591604466107-ec97de577aff", label: "Western" },
                        { id: "photo-1727430256509-0f897d6f4765", label: "Pre-wedding" },
                      ].map(({ id, label }) => (
                        <div key={id} className="flex-1">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-[var(--p-surface-subtle)]">
                            <Image
                              src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=200&q=70`}
                              alt={`Example ${label} couple photo`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <p className="mt-0.5 text-center text-[9px] text-[var(--p-muted)]">{label}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[10px] text-[var(--p-muted)]">
                      Clear face, good lighting. Portrait orientation works best.
                    </p>
                  </div>
                </Card>
                <Card variant="subtle" padding="sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--p-ink)]">
                      Gallery photos ({data.gallery.length})
                    </span>
                    {data.gallery.some((g) => g.url.startsWith("/templates/")) && (
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "gallery",
                            data.gallery.filter((g) => !g.url.startsWith("/templates/")),
                          )
                        }
                        className="text-xs font-medium text-[var(--p-accent)] hover:underline"
                      >
                        Clear sample photos
                      </button>
                    )}
                  </div>
                  <label className="mt-2 block text-xs text-[var(--p-muted)]">
                    Upload new photo
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-1.5 block w-full text-xs text-[var(--p-muted)] file:mr-3 file:rounded-[8px] file:border file:border-[var(--p-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--p-ink)]"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadImage(f, "gallery").catch((err) => setMessage(String(err)));
                      }}
                    />
                  </label>
                  {data.gallery.length === 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-[var(--p-muted)]">
                        Example gallery photos
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: "photo-1587271636175-90d58cdad458", label: "Ceremony" },
                          { id: "photo-1599462616558-2b75fd26a283", label: "Romantic" },
                          { id: "photo-1775566417313-e57b7c47716c", label: "Outdoor" },
                          { id: "photo-1779475559689-a19f9c339352", label: "Candid" },
                        ].map(({ id, label }) => (
                          <div key={id} className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[var(--p-surface-subtle)]">
                            <Image
                              src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=200&q=70`}
                              alt={`Example ${label} wedding photo`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                            <span className="absolute bottom-1 left-1 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white">
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-1.5 text-[10px] text-[var(--p-muted)]">
                        Upload 4–8 photos: ceremony, candid moments, family &amp; celebrations.
                      </p>
                    </div>
                  )}
                  {data.gallery.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {data.gallery.map((item, idx) => (
                        <div
                          key={item.id}
                          className="rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-white p-1.5"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-[var(--p-surface-subtle)]">
                            <Image
                              src={item.url}
                              alt={item.caption || `Gallery photo ${idx + 1}`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`Remove photo ${idx + 1}`}
                              onClick={() =>
                                update(
                                  "gallery",
                                  data.gallery.filter((g) => g.id !== item.id),
                                )
                              }
                              className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={item.caption || ""}
                            onChange={(e) => {
                              const next = data.gallery.map((g) =>
                                g.id === item.id ? { ...g, caption: e.target.value } : g,
                              );
                              update("gallery", next);
                            }}
                            placeholder="Caption"
                            className="mt-1.5 w-full rounded-[6px] border border-[var(--p-border)] px-2 py-1 text-xs text-[var(--p-ink)] focus:border-[var(--p-accent)] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}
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
                {templates.map((t) => (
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
                      {price} — Pay via Google Pay / UPI
                    </h2>
                    <p className="text-xs text-[var(--p-muted)]">
                      Current plan: {plan} · Site stays live for 1 year · Removes watermark.
                    </p>
                  </div>
                  <Badge
                    tone={
                      published && paymentStatus === "paid"
                        ? "success"
                        : paymentStatus === "upi_pending"
                          ? "gold"
                          : "neutral"
                    }
                  >
                    {published && paymentStatus === "paid"
                      ? "Live & Paid"
                      : paymentStatus === "upi_pending"
                        ? "Awaiting verification"
                        : "Unpaid draft"}
                  </Badge>
                </div>

                {referralCode && quote && quote.amountInr * 100 > NO_REFERRAL_UPTO_PAISE && (
                  <div className="mt-3">
                    <Toast tone="success" message={`Referral applied: ${referralCode}`} />
                  </div>
                )}

                {paymentStatus === "paid" && published ? (
                  <div className="mt-4 rounded-[var(--p-r-md)] border border-[var(--p-success)]/30 bg-[var(--p-surface)] p-4">
                    <p className="text-sm font-semibold text-[var(--p-success)]">
                      Your wedding invitation is live and active!
                    </p>
                    <p className="mt-1 text-xs text-[var(--p-muted)]">
                      Share your link: <span className="font-mono text-[var(--p-ink)]">{siteHost}/w/{slug}</span>
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-5 border-t border-[var(--p-border)] pt-5 sm:grid-cols-[200px_1fr]">
                    <div className="flex flex-col items-center rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-white p-3">
                      <Image
                        src="/images/gpay-scanner.jpg"
                        alt={`Google Pay QR scanner for ${payeeName}`}
                        width={200}
                        height={260}
                        unoptimized
                        className="h-auto w-full max-w-[180px] rounded-[var(--p-r-sm)] object-contain"
                      />
                      <a
                        href={upiPayUrl}
                        className="mt-2 inline-flex w-full items-center justify-center rounded-[var(--p-r-sm)] bg-[var(--p-accent)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--p-accent-hover)] sm:hidden"
                      >
                        Open UPI App to Pay {price}
                      </a>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-[var(--p-ink)]">
                          Scan with Google Pay, PhonePe, Paytm, or any UPI app
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <code className="rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--p-ink)]">
                            {upiId}
                          </code>
                          <button
                            type="button"
                            onClick={() => void copyUpiId()}
                            className="inline-flex items-center gap-1.5 rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--p-ink-secondary)] hover:bg-[var(--p-surface-subtle)]"
                          >
                            {upiCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[var(--p-success)]" aria-hidden />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden />
                                Copy UPI ID
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs text-[var(--p-muted)]">
                          Payee: <span className="font-medium text-[var(--p-ink)]">{payeeName}</span> · Amount: <span className="font-medium text-[var(--p-ink)]">{price}</span>
                        </p>
                      </div>

                      <div className="rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] p-3">
                        <p className="text-xs font-semibold text-[var(--p-ink)]">
                          1. Paste your UTR / UPI Transaction ID
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--p-muted)]">
                          After paying {price}, enter the 12-digit UTR / reference number below so we can verify and publish your site.
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <div className="min-w-[180px] flex-1">
                            <Input
                              value={utr}
                              onChange={(e) => setUtr(e.target.value)}
                              placeholder="UTR / UPI reference number"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="primary"
                            size="md"
                            disabled={submittingUtr || utr.trim().length < 6}
                            onClick={() => void submitUtr()}
                          >
                            {submittingUtr ? "Submitting…" : "Submit UTR"}
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] p-3">
                        <div>
                          <p className="text-xs font-semibold text-[var(--p-ink)]">
                            2. Send screenshot or call for instant access
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[var(--p-muted)]">
                            <Phone className="h-3.5 w-3.5 text-[var(--p-accent)]" aria-hidden />
                            <a href={`tel:+${whatsAppDigits()}`} className="font-medium text-[var(--p-ink)] hover:underline">
                              {supportPhoneDisplay}
                            </a>
                          </p>
                        </div>
                        <Button href={waConfirmHref} external variant="secondary" size="sm">
                          <MessageCircle className="h-3.5 w-3.5 text-[var(--p-accent)]" aria-hidden />
                          WhatsApp Screenshot
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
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
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        title="Import from Wedding Card"
        description="Upload a photo of the physical wedding card and/or paste the card text to auto-fill names, parents, dates, venue, and events."
      >
        <div className="space-y-4">
          <label className="block text-sm font-medium text-[var(--p-ink)]">
            Upload wedding card image
            <input
              type="file"
              accept="image/*"
              className="mt-2 block w-full text-xs text-[var(--p-muted)] file:mr-3 file:rounded-[8px] file:border file:border-[var(--p-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--p-ink)]"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleCardFileChange(f);
              }}
            />
          </label>

          {(cardImageDataUrl || cardPreviewUrl) && (
            <div className="overflow-hidden rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-2">
              <Image
                src={cardImageDataUrl || cardPreviewUrl}
                alt="Uploaded wedding card preview"
                width={480}
                height={320}
                unoptimized
                className="max-h-48 w-full rounded-[6px] object-contain"
              />
            </div>
          )}

          <Textarea
            label="Paste card text (names, dates, events, venue, phone)"
            rows={5}
            value={cardText}
            onChange={(e) => setCardText(e.target.value)}
            placeholder="e.g. Smt. Sarita & Sh. Sanjeev Chauhan invite you to Akshay Chauhan weds Vanshika Rajput on 14th January 2027..."
          />

          {cardNote && <Toast tone="info" message={cardNote} />}

          {cardPatch && (
            <div className="rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface-subtle)] p-3 text-xs text-[var(--p-ink)]">
              <p className="font-semibold">Extracted preview:</p>
              <ul className="mt-1 space-y-0.5 text-[var(--p-ink-secondary)]">
                {cardPatch.groomName && cardPatch.brideName && (
                  <li>
                    Couple: {cardPatch.groomName} &amp; {cardPatch.brideName}
                  </li>
                )}
                {cardPatch.groomParents && <li>Groom parents: {cardPatch.groomParents}</li>}
                {cardPatch.brideParents && <li>Bride parents: {cardPatch.brideParents}</li>}
                {cardPatch.venueName && <li>Venue: {cardPatch.venueName}</li>}
                {cardPatch.events && <li>Events found: {cardPatch.events.length}</li>}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="md" onClick={() => setCardModalOpen(false)}>
              Close
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={cardBusy || (!cardText.trim() && !cardImageDataUrl)}
              onClick={() => void runCardImport()}
            >
              {cardBusy ? "Extracting…" : "Extract Details"}
            </Button>
            {cardPatch && (
              <Button type="button" variant="primary" size="md" onClick={applyCardPatch}>
                Apply to Invitation
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

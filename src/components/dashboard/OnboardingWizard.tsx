"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import type { TemplateId } from "@/lib/schema";

type TemplateMeta = (typeof LISTED_TEMPLATE_LIST)[number];

const STEPS = ["Template", "Details", "Preview"] as const;

export function OnboardingWizard({ templates }: { templates: TemplateMeta[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [templateId, setTemplateId] = useState<TemplateId>(templates[0]?.id || "royal-temple");
  const [groomName, setGroomName] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomNameHi, setGroomNameHi] = useState("");
  const [brideNameHi, setBrideNameHi] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const progress = ((step + 1) / STEPS.length) * 100;

  async function createInvite() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          data: {
            groomName: groomName.trim() || "Groom",
            brideName: brideName.trim() || "Bride",
            groomNameHi: groomNameHi.trim(),
            brideNameHi: brideNameHi.trim(),
            weddingDate: weddingDate ? `${weddingDate}T19:30:00+05:30` : undefined,
            venueAddress: city.trim(),
            venueName: city.trim(),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create invite");
      router.push(`/dashboard/${json.wedding.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create invite");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="dash-eyebrow">New invite</p>
      <h1 className="dash-h1 mt-1">Set up your Kalash site</h1>
      <p className="dash-muted mt-2">
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-kt-gold/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-kt-marigold to-kt-saffron transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="dash-card mt-6 p-5 sm:p-7">
        {step === 0 && (
          <div className="space-y-3">
            <h2 className="dash-h2">Choose your template</h2>
            <p className="dash-muted">Royal Temple is our cinematic flagship — more themes ship soon.</p>
            {templates.map((t) => (
              <label
                key={t.id}
                className={`block cursor-pointer rounded-kt-md border px-4 py-3 transition ${
                  templateId === t.id
                    ? "border-kt-maroon bg-kt-peach/40"
                    : "border-kt-gold/30 hover:border-kt-maroon/50"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name="template"
                  checked={templateId === t.id}
                  onChange={() => setTemplateId(t.id)}
                />
                <span className="font-kt-display text-xl text-kt-maroon-deep">{t.name}</span>
                <span className="ml-2 font-kt-hindi text-sm text-kt-crimson">{t.hindiName}</span>
                <p className="mt-1 text-sm text-kt-muted">{t.blurb}</p>
                <Link
                  href={`/demo/${t.id}`}
                  className="mt-2 inline-block text-sm font-semibold text-kt-maroon"
                  target="_blank"
                >
                  Preview demo →
                </Link>
              </label>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="dash-h2">Couple &amp; date</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                Groom (English)
                <input
                  className="dash-input mt-2"
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  placeholder="Vihaan"
                />
              </label>
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                Bride (English)
                <input
                  className="dash-input mt-2"
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder="Ananya"
                />
              </label>
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                Groom (Hindi, optional)
                <input
                  className="dash-input mt-2 font-kt-hindi"
                  value={groomNameHi}
                  onChange={(e) => setGroomNameHi(e.target.value)}
                />
              </label>
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                Bride (Hindi, optional)
                <input
                  className="dash-input mt-2 font-kt-hindi"
                  value={brideNameHi}
                  onChange={(e) => setBrideNameHi(e.target.value)}
                />
              </label>
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                Wedding date
                <input
                  type="date"
                  className="dash-input mt-2"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                />
              </label>
              <label className="block text-xs font-kt-label uppercase tracking-widest text-kt-gold-text">
                City
                <input
                  className="dash-input mt-2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Udaipur"
                />
              </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="dash-h2">See your invite</h2>
            <p className="dash-muted">
              We&apos;ll open the editor with{" "}
              <strong className="text-kt-ink">
                {groomName || "Groom"} & {brideName || "Bride"}
              </strong>{" "}
              on{" "}
              <strong className="text-kt-ink">
                {templates.find((t) => t.id === templateId)?.name}
              </strong>
              . Finish events, photos, and RSVP in the checklist.
            </p>
            <ul className="grid gap-2 text-sm text-kt-muted sm:grid-cols-2">
              {["Basics", "Events", "Family", "Story & photos", "RSVP & venue", "Publish"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-kt-gold/50 text-[10px]">
                      ◇
                    </span>
                    {item}
                  </li>
                ),
              )}
            </ul>
            {error && <p className="text-sm text-kt-crimson">{error}</p>}
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-kt-gold/25 bg-kt-parchment/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
        <div className="mx-auto flex max-w-3xl justify-between gap-3">
          <button
            type="button"
            className="dash-btn-ghost"
            disabled={step === 0 || busy}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="dash-btn-primary"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              className="dash-btn-gold"
              disabled={busy}
              onClick={() => void createInvite()}
            >
              {busy ? "Creating…" : "Open editor"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Badge, Button, Card, Input, Toast } from "@/components/ui";
import { LISTED_TEMPLATE_LIST } from "@/lib/demo-data";
import type { TemplateId } from "@/lib/schema";
import { coupleDisplayName } from "@/lib/utils";

type TemplateMeta = (typeof LISTED_TEMPLATE_LIST)[number];

const STEPS = ["Template", "Details", "Confirm"] as const;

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
    <div className="mx-auto max-w-2xl pb-16 lg:pb-0">
      <p className="product-eyebrow">New invite</p>
      <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[var(--p-ink)]">
        Set up your Kalash site
      </h1>
      <p className="mt-1.5 text-sm text-[var(--p-muted)]">
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </p>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--p-surface-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--p-accent)] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <Card variant="default" padding="lg" className="mt-6">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--p-ink)]">Choose your template</h2>
              <p className="mt-1 text-sm text-[var(--p-muted)]">
                Royal Temple is our hand-illustrated, scroll-animated flagship invite.
              </p>
            </div>
            <div className="space-y-3">
              {templates.map((t) => {
                const selected = templateId === t.id;
                return (
                  <label
                    key={t.id}
                    className={`block cursor-pointer rounded-[var(--p-r-md)] border p-4 transition ${
                      selected
                        ? "border-[var(--p-accent)] bg-[var(--p-accent-soft)]"
                        : "border-[var(--p-border)] bg-[var(--p-surface)] hover:bg-[var(--p-surface-subtle)]"
                    }`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      name="template"
                      checked={selected}
                      onChange={() => setTemplateId(t.id)}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-xl font-semibold text-[var(--p-ink)]">
                          {t.name}
                        </span>
                        <Badge tone="gold">{t.hindiName}</Badge>
                      </div>
                      {selected && <Badge tone="accent">Selected</Badge>}
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--p-muted)]">{t.blurb}</p>
                    <Link
                      href={`/demo/${t.id}`}
                      className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[var(--p-accent)] hover:underline"
                      target="_blank"
                    >
                      Preview demo →
                    </Link>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--p-ink)]">Couple &amp; date</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Groom name (English)"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder="Vihaan"
              />
              <Input
                label="Bride name (English)"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder="Ananya"
              />
              <Input
                label="Groom name (Hindi, optional)"
                value={groomNameHi}
                onChange={(e) => setGroomNameHi(e.target.value)}
                placeholder="विहान"
              />
              <Input
                label="Bride name (Hindi, optional)"
                value={brideNameHi}
                onChange={(e) => setBrideNameHi(e.target.value)}
                placeholder="अनन्या"
              />
              <Input
                label="Wedding date"
                type="date"
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
              />
              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Jaipur"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--p-ink)]">Ready to customise</h2>
            <p className="text-sm leading-relaxed text-[var(--p-muted)]">
              We&apos;ll open the editor for{" "}
              <strong className="text-[var(--p-ink)]">
                {coupleDisplayName({ groomName, brideName })}
              </strong>{" "}
              using{" "}
              <strong className="text-[var(--p-ink)]">
                {templates.find((t) => t.id === templateId)?.name}
              </strong>
              . You can add events, photos, venue maps, and publish when ready.
            </p>
            <ul className="grid gap-2.5 text-sm text-[var(--p-ink-secondary)] sm:grid-cols-2">
              {["Basics & parents", "Ceremony schedule", "Story & gallery", "Venue & RSVP", `Publish for ₹${templates.find((t) => t.id === templateId)?.priceTierInr ?? ""}`].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--p-accent-soft)] text-[var(--p-accent)]">
                      <Check className="h-3 w-3" aria-hidden />
                    </span>
                    {item}
                  </li>
                ),
              )}
            </ul>
            {error && <Toast tone="error" message={error} />}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--p-border)] pt-5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={step === 0 || busy}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="md"
              loading={busy}
              onClick={() => void createInvite()}
            >
              {busy ? "Creating…" : "Open editor"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

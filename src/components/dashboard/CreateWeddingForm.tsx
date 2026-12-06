"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TemplateId } from "@/lib/schema";

type TemplateMeta = {
  id: TemplateId;
  name: string;
  hindiName: string;
  blurb: string;
};

export function CreateWeddingForm({ templates }: { templates: TemplateMeta[] }) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState<TemplateId>(templates[0]?.id || "royal-temple");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      router.push(`/dashboard/${json.wedding.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create");
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 space-y-3">
      {templates.map((t) => (
        <label
          key={t.id}
          className={`block cursor-pointer border px-3 py-3 transition ${
            templateId === t.id ? "border-gold bg-gold/10" : "border-gold/20 hover:border-gold/40"
          }`}
        >
          <input
            type="radio"
            className="sr-only"
            name="template"
            checked={templateId === t.id}
            onChange={() => setTemplateId(t.id)}
          />
          <span className="font-cormorant text-lg text-ivory">{t.name}</span>
          <span className="ml-2 text-xs text-gold/70">{t.hindiName}</span>
          <p className="mt-1 text-xs text-gold-soft/60">{t.blurb}</p>
        </label>
      ))}
      {error && <p className="text-sm text-red-300">{error}</p>}
      <button type="button" className="btn-gold w-full" disabled={busy} onClick={create}>
        {busy ? "Creating…" : "Create wedding site"}
      </button>
    </div>
  );
}

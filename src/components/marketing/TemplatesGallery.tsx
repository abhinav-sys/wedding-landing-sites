"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import type { StorefrontTemplate } from "@/lib/pricing";
import type { PriceTier } from "@/lib/template-catalog";

type Sort = "featured" | "low" | "high";

export function TemplatesGallery({ templates, tiers }: { templates: StorefrontTemplate[]; tiers: PriceTier[] }) {
  const [tier, setTier] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  // The home page pricing cards link here with ?tier=<id>.
  useEffect(() => {
    setTier(new URLSearchParams(window.location.search).get("tier") || "");
  }, []);

  function choose(id: string) {
    setTier(id);
    window.history.replaceState(null, "", id ? `?tier=${id}` : window.location.pathname);
  }

  const active = tiers.some((t) => t.id === tier) ? tier : "";
  const needle = query.trim().toLowerCase();
  const shown = templates.filter(
    (t) => (!active || t.tier === active) && (!needle || `${t.name} ${t.blurb} ${t.hindiName}`.toLowerCase().includes(needle)),
  );
  if (sort !== "featured") {
    shown.sort((a, b) => (sort === "low" ? 1 : -1) * (a.priceTierInr - b.priceTierInr));
  }

  const tab = (id: string, label: string) => (
    <button
      key={id}
      type="button"
      aria-pressed={active === id}
      onClick={() => choose(id)}
      className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition ${
        active === id
          ? "border-[var(--p-accent)] bg-[var(--p-accent)] text-white"
          : "border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-ink)] hover:border-[var(--p-border-strong)]"
      }`}
    >
      {label}
    </button>
  );

  const field =
    "min-h-[44px] rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] px-3 text-sm text-[var(--p-ink)]";

  return (
    <section className="py-8 sm:py-12">
      <div className="product-container">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Price categories">
          {tab("", `All (${templates.length})`)}
          {tiers.map((t) => tab(t.id, `${t.name} · ₹${t.priceInr}`))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--p-muted)]">
            {tiers.find((t) => t.id === active)?.description || "Every design includes RSVP, WhatsApp links and 1 year live."}
          </p>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <input
              type="search"
              aria-label="Search designs"
              placeholder="Search designs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${field} min-w-0 flex-1`}
            />
            <select aria-label="Sort designs" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field}>
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>

        {shown.length === 0 && (
          <p className="py-16 text-center text-sm text-[var(--p-muted)]">No designs match your search.</p>
        )}
        <div className="mt-6 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((tpl) => (
            <article
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] shadow-[var(--p-shadow-sm)] transition hover:shadow-[var(--p-shadow-md)]"
            >
              <Link href={`/demo/${tpl.id}`} className="relative block aspect-[4/5] overflow-hidden bg-[var(--p-surface-subtle)]">
                <Image
                  src={tpl.previewCard || "/templates/royal-temple/scenes/s1-sky-m-1080w.webp"}
                  alt={`${tpl.name} preview`}
                  fill
                  unoptimized
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{ background: `linear-gradient(180deg, transparent 40%, ${tpl.accent} 100%)` }}
                />
                <span className="absolute bottom-4 left-4 right-4 text-center text-sm font-semibold tracking-[0.18em] text-white uppercase drop-shadow">
                  {tpl.name}
                </span>
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  {tpl.badge && <Badge tone="accent">{tpl.badge === "new" ? "New" : "Popular"}</Badge>}
                  <Badge tone="gold">{tiers.find((t) => t.id === tpl.tier)?.name}</Badge>
                  {tpl.supportsHindi && <Badge tone="neutral">Hindi + English</Badge>}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--p-ink)]">{tpl.name}</h2>
                    <p className="mt-0.5 text-sm text-[var(--p-muted)]" lang="hi">{tpl.hindiName}</p>
                  </div>
                  <p className="text-2xl font-semibold text-[var(--p-ink)]">₹{tpl.priceTierInr}</p>
                </div>
                <p className="text-sm leading-relaxed text-[var(--p-muted)]">{tpl.blurb}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                  <Button href={`/dashboard/new?template=${tpl.id}`} variant="primary" size="md">
                    Create
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href={`/demo/${tpl.id}`} variant="secondary" size="md">
                    Live demo
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

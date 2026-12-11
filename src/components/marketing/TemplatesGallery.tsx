import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { PRICE_INR } from "@/lib/utils";
import type { TemplateMeta } from "@/templates/types";

/* Link used for cover; Button uses href for CTAs. */

export function TemplatesGallery({ templates }: { templates: TemplateMeta[] }) {
  if (templates.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="product-container">
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((tpl) => {
            const cover = tpl.previewCard || "/templates/royal-temple/scenes/s1-sky-m-1080w.webp";
            const isLive = tpl.status === "live";
            return (
              <article
                key={tpl.id}
                className="group flex flex-col overflow-hidden rounded-[var(--p-r-md)] border border-[var(--p-border)] bg-[var(--p-surface)] shadow-[var(--p-shadow-sm)] transition hover:shadow-[var(--p-shadow-md)]"
              >
                <Link
                  href={`/demo/${tpl.id}`}
                  className="relative block aspect-[4/5] overflow-hidden bg-[var(--p-surface-subtle)]"
                >
                  <Image
                    src={cover}
                    alt={`${tpl.name} preview`}
                    fill
                    unoptimized
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                      background: `linear-gradient(180deg, transparent 40%, ${tpl.accent} 100%)`,
                    }}
                  />
                  <span className="absolute bottom-4 left-4 right-4 text-center text-sm font-semibold tracking-[0.18em] text-white uppercase drop-shadow">
                    {tpl.name}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={isLive ? "gold" : "neutral"}>
                      {isLive ? (
                        <>
                          <Sparkles className="h-3 w-3" aria-hidden />
                          Live
                        </>
                      ) : (
                        "Preview"
                      )}
                    </Badge>
                    {tpl.supportsHindi && <Badge tone="neutral">Hindi + English</Badge>}
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--p-ink)]">
                      {tpl.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-[var(--p-muted)]" lang="hi">
                      {tpl.hindiName}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--p-muted)]">{tpl.blurb}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                    <Button href={`/dashboard/new?template=${tpl.id}`} variant="primary" size="md">
                      Create — ₹{PRICE_INR}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button href={`/demo/${tpl.id}`} variant="secondary" size="md">
                      Live demo
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

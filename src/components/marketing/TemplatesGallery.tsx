"use client";

import Link from "next/link";
import type { TemplateMeta } from "@/templates/types";

const SWATCHES: Record<string, string[]> = {
  "royal-temple": ["#4A0E1E", "#B8801A", "#F29A1F", "#FFF6E5"],
};

export function TemplatesGallery({ templates }: { templates: TemplateMeta[] }) {
  return (
    <section className="pb-20 pt-6">
      <div className="mkt-wrap">
        <div className="mt-2 grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-7">
          {templates.map((t) => (
            <article key={t.id} className="mkt-card overflow-hidden lg:-translate-y-1 lg:shadow-kt-lift">
              <TemplatePoster id={t.id} preview={t.previewCard} />
              <TemplateCardMeta template={t} swatches={SWATCHES[t.id]} />
            </article>
          ))}
        </div>

        <GalleryBottomCta />
      </div>
    </section>
  );
}

function TemplatePoster({ id, preview }: { id: string; preview: string }) {
  return (
    <div className="group relative aspect-[9/11] overflow-hidden rounded-t-[22px] bg-kt-parchment">
      <span className="absolute left-3 top-3 z-[3] rounded-full bg-kt-maroon-deep px-2.5 py-0.5 text-[11px] font-semibold text-kt-gold-light">
        Most loved
      </span>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full bg-gradient-to-b from-kt-blush to-kt-cream" />
      )}
      <div className="absolute inset-x-0 bottom-0 hidden justify-center bg-gradient-to-t from-[rgba(43,20,24,0.55)] to-transparent p-3.5 lg:flex lg:opacity-0 lg:transition lg:group-hover:opacity-100">
        <Link href={`/demo/${id}`} className="mkt-btn mkt-btn-gold !h-9 !text-xs">
          Preview live
        </Link>
      </div>
    </div>
  );
}

function TemplateCardMeta({
  template,
  swatches,
}: {
  template: TemplateMeta;
  swatches?: string[];
}) {
  const religionLabel =
    template.religion === "hindu-north"
      ? "Hindu · North"
      : template.religion === "hindu-south"
        ? "Kerala"
        : template.religion;

  return (
    <div className="px-3.5 py-3">
      <div className="flex items-start justify-between gap-2">
        <p className="font-kt-display text-lg font-semibold leading-tight text-kt-maroon-deep lg:text-[1.375rem]">
          {template.name}
        </p>
        {swatches ? (
          <span className="flex shrink-0">
            {swatches.map((color) => (
              <i
                key={color}
                className="ml-[-3px] h-3 w-3 rounded-full border-[1.5px] border-white first:ml-0"
                style={{ background: color }}
              />
            ))}
          </span>
        ) : null}
      </div>
      <div className="mt-0.5 flex justify-between text-[13px] text-kt-muted">
        <span>{religionLabel}</span>
        <span className="hidden lg:inline">Cormorant · Cinzel</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 lg:hidden">
        <Link href={`/demo/${template.id}`} className="mkt-btn mkt-btn-gold !h-9 !text-xs">
          Preview live
        </Link>
        <Link href={`/login?template=${template.id}`} className="mkt-btn mkt-btn-ghost !h-9 !text-xs">
          Use template
        </Link>
      </div>
    </div>
  );
}

function GalleryBottomCta() {
  return (
    <div className="mkt-card mt-10 border-[rgba(242,196,90,0.35)] bg-gradient-to-b from-kt-maroon-deep to-[#2e0813] p-8 text-center text-kt-on-dark">
      <p className="mkt-eyebrow mkt-eyebrow--light">Can&apos;t decide?</p>
      <h3 className="mkt-h3 mt-2 !text-kt-on-dark">
        Start with Royal Temple — refine anytime before and after publishing.
      </h3>
      <Link href="/login" className="mkt-btn mkt-btn-gold mt-5">
        Start free
      </Link>
    </div>
  );
}

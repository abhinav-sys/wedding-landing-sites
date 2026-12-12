import Link from "next/link";
import { KERNEL_DEF_LIST } from "@/templates/defs";
import { TEMPLATE_META_SYNC } from "@/templates/registry";

export const dynamic = "force-static";

/** Dev-only matrix: every kernel template at a glance. */
export default function TemplatesMatrixPage() {
  const rows = [
    TEMPLATE_META_SYNC["royal-temple"],
    ...KERNEL_DEF_LIST.map((d) => TEMPLATE_META_SYNC[d.meta.id as keyof typeof TEMPLATE_META_SYNC]),
  ].filter(Boolean);

  return (
    <main className="min-h-screen bg-[#FBF8F3] px-4 py-10 text-[#1C1917]">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#7A1F2B] uppercase">
          Dev · templates matrix
        </p>
        <h1 className="mt-2 font-serif text-3xl">All templates (390 preview links)</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6B524E]">
          Open each demo, clear sessionStorage for the gate, and review at 390×844. Kernel defs:{" "}
          {KERNEL_DEF_LIST.length}.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((meta) => (
            <Link
              key={meta.id}
              href={`/demo/${meta.id}`}
              className="rounded-2xl border border-[#E8DFD4] bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div
                className="mb-3 aspect-[4/5] rounded-xl bg-cover bg-center"
                style={{
                  backgroundImage: meta.previewCard ? `url(${meta.previewCard})` : undefined,
                  backgroundColor: meta.accent,
                }}
              />
              <p className="text-xs tracking-wide text-[#6B524E] uppercase">{meta.status}</p>
              <h2 className="font-serif text-xl">{meta.name}</h2>
              <p className="text-sm text-[#6B524E]" lang="hi">
                {meta.hindiName}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-[#6B524E]">{meta.blurb}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

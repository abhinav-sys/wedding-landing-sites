"use client";

import { useEffect, useMemo, useState } from "react";
import { InviteProvider, type Guest, type PublicWedding } from "@/lib/invite";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { TEMPLATES } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";

type Props = {
  wedding?: Pick<
    WeddingRecord,
    "id" | "templateId" | "data" | "slug" | "paymentStatus" | "published"
  >;
  data?: WeddingData;
  templateId?: TemplateId;
  showWatermark?: boolean;
  preview?: boolean;
  weddingId?: string;
  slug?: string;
  guest?: Guest;
  initialLang?: "en" | "hi";
  demo?: boolean;
};

export default function WeddingSite({
  wedding,
  data: dataProp,
  templateId: templateProp,
  showWatermark = false,
  preview = false,
  weddingId,
  slug,
  guest = null,
  initialLang = "en",
  demo = false,
}: Props) {
  const data = dataProp || wedding?.data;
  const templateId = templateProp || wedding?.templateId || "royal-temple";
  const liveSlug = slug || wedding?.slug || `demo-${templateId}`;
  const [mod, setMod] = useState<TemplateModule | null>(null);

  useEffect(() => {
    let cancelled = false;
    void TEMPLATES[templateId]().then((loaded) => {
      if (!cancelled) {
        loaded.registerMessages?.();
        setMod(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  const publicWedding = useMemo<PublicWedding>(() => {
    if (wedding) {
      return {
        id: wedding.id,
        slug: wedding.slug,
        templateId: wedding.templateId,
        data: wedding.data,
        paymentStatus: wedding.paymentStatus,
        published: wedding.published,
      };
    }
    return {
      id: weddingId || `preview-${templateId}`,
      slug: liveSlug,
      templateId,
      data: data || ({} as WeddingData),
      paymentStatus: "unpaid",
      published: false,
    };
  }, [wedding, weddingId, templateId, liveSlug, data]);

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FDFBF7] p-8 text-[#3E2723]">
        <p>Wedding content unavailable.</p>
      </div>
    );
  }

  const Render = mod?.Render;
  return (
    <InviteProvider
      value={{
        wedding: publicWedding,
        templateId,
        slug: liveSlug,
        preview,
        demo,
        guest,
        initialLang: guest?.language || data.defaultLanguage || initialLang,
      }}
    >
      {Render ? (
        <Render
          wedding={wedding}
          data={data}
          templateId={templateId}
          showWatermark={showWatermark}
          preview={preview}
          weddingId={weddingId}
          slug={liveSlug}
        />
      ) : (
        <div className="flex min-h-[40vh] items-center justify-center bg-[#FDFBF7] text-sm text-[#6B4A45]">
          Loading invitation…
        </div>
      )}
    </InviteProvider>
  );
}

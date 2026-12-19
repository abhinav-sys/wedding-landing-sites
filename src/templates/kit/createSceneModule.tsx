"use client";

import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";
import { ChapterInvite, type InviteDesign } from "./ChapterInvite";

export function createSceneModule(design: InviteDesign): TemplateModule {
  const id = design.themeId;
  function Render({ wedding, data: dataProp, showWatermark, weddingId, slug }: TemplateRenderProps) {
    const data = dataProp || wedding?.data;
    if (!data) return null;
    return (
      <ChapterInvite
        design={design}
        data={data}
        watermark={Boolean(showWatermark) || (wedding ? wedding.paymentStatus !== "paid" : false)}
        weddingId={weddingId || wedding?.id}
        slug={slug || wedding?.slug}
      />
    );
  }
  return { id, meta: TEMPLATE_META_SYNC[id], Render };
}

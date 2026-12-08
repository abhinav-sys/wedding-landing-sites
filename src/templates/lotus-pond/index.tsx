"use client";

import { GenericTemplate, type TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";

export const id = "lotus-pond" as const;
export const meta = TEMPLATE_META_SYNC["lotus-pond"];

export function Render(props: TemplateRenderProps) {
  return <GenericTemplate {...props} templateId={"lotus-pond"} />;
}

const mod: TemplateModule = { id, meta, Render };
export default mod;

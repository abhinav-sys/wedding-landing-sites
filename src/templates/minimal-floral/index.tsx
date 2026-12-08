"use client";

import { GenericTemplate, type TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";

export const id = "minimal-floral" as const;
export const meta = TEMPLATE_META_SYNC["minimal-floral"];

export function Render(props: TemplateRenderProps) {
  return <GenericTemplate {...props} templateId={"minimal-floral"} />;
}

const mod: TemplateModule = { id, meta, Render };
export default mod;

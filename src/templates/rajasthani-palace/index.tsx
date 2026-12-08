"use client";

import { GenericTemplate, type TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";

export const id = "rajasthani-palace" as const;
export const meta = TEMPLATE_META_SYNC["rajasthani-palace"];

export function Render(props: TemplateRenderProps) {
  return <GenericTemplate {...props} templateId={"rajasthani-palace"} />;
}

const mod: TemplateModule = { id, meta, Render };
export default mod;

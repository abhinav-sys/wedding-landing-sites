"use client";

import { GenericTemplate, type TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import type { TemplateModule } from "@/templates/types";

export const id = "royal-temple" as const;
export const meta = TEMPLATE_META_SYNC["royal-temple"];

export function Render(props: TemplateRenderProps) {
  return <GenericTemplate {...props} templateId="royal-temple" />;
}

const mod: TemplateModule = { id, meta, Render };
export default mod;

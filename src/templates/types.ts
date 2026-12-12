import type { ComponentType } from "react";
import type { TemplateId } from "@/lib/schema";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";

export type TemplateMeta = {
  id: TemplateId;
  name: string;
  hindiName: string;
  blurb: string;
  religion: "hindu-north" | "hindu-south" | "sikh" | "muslim" | "christian" | "modern";
  priceTierInr: number;
  previewCard: string;
  ogBase?: string;
  supportsHindi: boolean;
  status?: "draft" | "preview" | "ready" | "live";
  /** Public gallery / picker visibility; defaults to true when omitted. */
  listed?: boolean;
  /** Legacy marketing fields kept for existing consumers. */
  accent: string;
  previewGradient: string;
};

export type TemplateModule = {
  id: TemplateId;
  meta: TemplateMeta;
  Render: ComponentType<TemplateRenderProps>;
  registerMessages?: () => void;
};

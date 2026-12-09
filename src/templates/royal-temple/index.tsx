"use client";

import "./royal-temple.css";

import { TemplateRenderer } from "@/templates/engine/TemplateRenderer";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { TEMPLATE_META_SYNC } from "@/templates/registry";
import { registerRoyalTempleMessages } from "@/templates/royal-temple/messages";
import { royalTempleConfig } from "@/templates/royal-temple/template.config";
import type { TemplateModule } from "@/templates/types";

export const id = "royal-temple" as const;
export const meta = TEMPLATE_META_SYNC["royal-temple"];

export function registerMessages() {
  registerRoyalTempleMessages();
}

export function Render(props: TemplateRenderProps) {
  return <TemplateRenderer config={royalTempleConfig} {...props} />;
}

const mod: TemplateModule = { id, meta, Render, registerMessages };
export default mod;

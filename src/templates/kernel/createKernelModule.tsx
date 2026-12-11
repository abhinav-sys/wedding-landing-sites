"use client";

import { registerMessages } from "@/lib/i18n";
import type { TemplateRenderProps } from "@/templates/generic/GenericTemplate";
import { KernelRender } from "@/templates/kernel/KernelRender";
import type { TemplateDef } from "@/templates/kernel/def";
import type { TemplateModule } from "@/templates/types";

/** Build a TemplateModule from a TemplateDef (volume-line templates). */
export function createKernelModule(def: TemplateDef): TemplateModule {
  const id = def.meta.id as TemplateModule["id"];

  function register() {
    registerMessages(def.meta.id, {
      en: def.messages.en,
      hi: def.messages.hi,
    });
  }

  register();

  function Render(props: TemplateRenderProps) {
    return <KernelRender def={def} {...props} />;
  }

  return {
    id,
    meta: {
      id,
      name: def.meta.name,
      hindiName: def.meta.hindiName,
      blurb: def.meta.blurb,
      religion: def.meta.religion,
      priceTierInr: def.meta.priceTierInr,
      previewCard: def.meta.previewCard,
      supportsHindi: def.meta.supportsHindi,
      status: def.meta.status,
      accent: def.meta.accent,
      previewGradient: def.meta.previewGradient,
      listed: def.meta.listed,
    },
    Render,
    registerMessages: register,
  };
}

import { registerMessages } from "@/lib/i18n";
import { peacockGardenConfig } from "./template.config";

/** Single source of truth for copy lives in template.config.ts (EN + HI key parity is gated). */
export const peacockMessages = peacockGardenConfig.messages;

export function registerPeacockGardenMessages() {
  registerMessages("peacock-garden", {
    en: peacockMessages.en,
    hi: peacockMessages.hi,
  });
}

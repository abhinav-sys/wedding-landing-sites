import { registerMessages } from "@/lib/i18n";
import { royalTempleConfig } from "@/templates/royal-temple/template.config";

export function registerRoyalTempleMessages() {
  registerMessages("en", royalTempleConfig.messages.en);
  registerMessages("hi", royalTempleConfig.messages.hi);
}

import type { ReactNode } from "react";
import { inviteFontClassName } from "@/lib/invite/fonts";

export default function DemoTemplateLayout({ children }: { children: ReactNode }) {
  return <div className={inviteFontClassName}>{children}</div>;
}

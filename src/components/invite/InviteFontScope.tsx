import type { ReactNode } from "react";
import { inviteFontClassName } from "@/lib/invite/fonts";

/** Scopes invite-only Google Font CSS variables to invitation, demo, and dev routes. */
export function InviteFontLayout({ children }: { children: ReactNode }) {
  return <div className={inviteFontClassName}>{children}</div>;
}

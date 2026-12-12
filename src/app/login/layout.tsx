import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Kalash with Google or a magic link to personalise, preview, and publish your wedding website.",
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}

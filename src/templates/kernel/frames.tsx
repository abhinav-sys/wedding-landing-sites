import type { CSSProperties, ReactNode } from "react";
import type { FrameMotif } from "@/templates/kernel/def";

const FRAME_STYLE: Record<FrameMotif, CSSProperties> = {
  arch: {
    borderRadius: "var(--kn-r-arch)",
    overflow: "hidden",
  },
  jharokha: {
    borderRadius: "48% 48% 12px 12px / 28% 28% 12px 12px",
    overflow: "hidden",
    boxShadow: "inset 0 0 0 3px var(--kn-gold)",
  },
  scallop: {
    borderRadius: "40% 40% 18px 18px / 22% 22% 18px 18px",
    overflow: "hidden",
  },
  lotus: {
    borderRadius: "50% 50% 20px 20px / 40% 40% 20px 20px",
    overflow: "hidden",
    boxShadow: "0 0 0 2px var(--kn-gold-light)",
  },
  geometric: {
    borderRadius: "8px",
    overflow: "hidden",
    clipPath: "polygon(6% 0, 94% 0, 100% 8%, 100% 92%, 94% 100%, 6% 100%, 0 92%, 0 8%)",
  },
};

export function Frame({
  motif,
  children,
  className,
}: {
  motif: FrameMotif;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className} data-frame={motif} style={FRAME_STYLE[motif]}>
      {children}
    </div>
  );
}

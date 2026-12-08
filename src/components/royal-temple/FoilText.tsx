"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

type Props = {
  children: ReactNode;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  style?: CSSProperties;
  /** Run one-shot foil-sweep when entering the viewport (default true). */
  sweep?: boolean;
};

export function FoilText({
  children,
  as: Tag = "span",
  className = "",
  style,
  sweep = true,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [swept, setSwept] = useState(false);

  useEffect(() => {
    if (!sweep || swept) return;
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setSwept(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSwept(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [sweep, swept]);

  // `foil` already sets relative + inline-block; avoid stacking a box that can paint over glyphs.
  const classes = ["foil", swept ? "foil-sweep" : "", className].filter(Boolean).join(" ");

  const Component = Tag as ElementType;

  return (
    <Component ref={ref} className={classes} style={style}>
      {children}
    </Component>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Defers mounting heavy scene trees until near the viewport (weight Workstream G). */
export function LazySceneGate({
  children,
  eager = false,
  minHeight = "100svh",
}: {
  children: ReactNode;
  eager?: boolean;
  minHeight?: string | number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [show, setShow] = useState(eager);

  useEffect(() => {
    if (eager) {
      setShow(true);
      return;
    }
    if (show) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager, show]);

  return (
    <div ref={ref} style={{ minHeight: show ? undefined : minHeight }}>
      {show ? children : null}
    </div>
  );
}

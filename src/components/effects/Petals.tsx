"use client";

import { useReducedMotion } from "framer-motion";

export function Petals({ color = "#D48C9A", count = 14 }: { color?: string; count?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="kalash-petal absolute block h-2 w-2 rounded-full opacity-70"
          style={{
            left: `${(i * 17) % 100}%`,
            top: `-${(i % 5) * 8}%`,
            background: color,
            animationDelay: `${i * 0.4}s`,
            animationDuration: `${8 + (i % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

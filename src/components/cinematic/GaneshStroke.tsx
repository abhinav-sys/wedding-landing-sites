"use client";

import { useEffect, useRef, useState } from "react";

const GANESH_SRC = "/templates/royal-temple/layers/s3-ganesh-lineart.svg";

/**
 * Loads the Ganesh SVG, converts fills to stroke-dash draw-on, then fades fill in.
 */
export function GaneshStroke({
  active,
  className = "",
  stroke = "#A8782F",
  durationMs = 1600,
}: {
  active: boolean;
  className?: string;
  stroke?: string;
  durationMs?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [markup, setMarkup] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(GANESH_SRC);
        const text = await res.text();
        if (!cancelled) setMarkup(text);
      } catch {
        if (!cancelled) setMarkup(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !markup || !active) return;

    const svg = host.querySelector("svg");
    if (!svg) return;

    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.overflow = "visible";

    const shapes = Array.from(
      svg.querySelectorAll<SVGGeometryElement>("path, circle, ellipse, polyline, polygon, line, rect"),
    );

    shapes.forEach((el, i) => {
      const prevFill = el.getAttribute("fill");
      if (prevFill && prevFill !== "none") {
        el.setAttribute("data-fill", prevFill);
      }
      el.setAttribute("fill", "none");
      el.setAttribute("stroke", stroke);
      el.setAttribute("stroke-width", "5");
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("stroke-linejoin", "round");

      let length = 120;
      try {
        if ("getTotalLength" in el && typeof el.getTotalLength === "function") {
          length = Math.max(1, el.getTotalLength());
        }
      } catch {
        length = 120;
      }

      el.style.strokeDasharray = String(length);
      el.style.strokeDashoffset = String(length);
      el.style.fillOpacity = "0";
      el.style.transition = "none";

      const delay = i * 8;
      window.setTimeout(() => {
        el.style.transition = `stroke-dashoffset ${durationMs}ms cubic-bezier(.22,1,.36,1)`;
        el.style.strokeDashoffset = "0";
        window.setTimeout(() => {
          const fill = el.getAttribute("data-fill") || stroke;
          el.setAttribute("fill", fill);
          el.style.transition = "fill-opacity 400ms ease";
          el.style.fillOpacity = "1";
          el.style.strokeOpacity = "0.35";
        }, durationMs);
      }, delay);
    });
  }, [active, durationMs, markup, stroke]);

  return (
    <div
      ref={hostRef}
      className={className}
      aria-hidden
      // SVG markup is our own asset; inject once loaded.
      dangerouslySetInnerHTML={markup ? { __html: markup } : undefined}
    />
  );
}

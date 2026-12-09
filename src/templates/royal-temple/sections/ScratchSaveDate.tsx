"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { usePrefersReducedMotion } from "@/lib/perf";

/**
 * Interactive antique-gold scratch plaque inside CountdownSection that reveals the
 * formatted wedding date (with keyboard & reduced-motion single-tap fallback).
 */
export function ScratchSaveDate({
  dateText,
  venueText,
  hintText,
  revealBtnLabel,
  lang,
}: {
  dateText: string;
  venueText?: string;
  hintText: string;
  revealBtnLabel: string;
  lang: "en" | "hi";
}) {
  const reduce = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reduce || revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 320;
    const h = 112;
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E8BC52");
    grad.addColorStop(0.5, "#F6DA86");
    grad.addColorStop(1, "#C9962E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle 3 gold diya motifs
    ctx.fillStyle = "rgba(122, 31, 43, 0.28)";
    for (const cx of [72, 160, 248]) {
      ctx.beginPath();
      ctx.arc(cx, 44, 14, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, 28, 4.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#4A0E1E";
    ctx.font = "600 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(hintText, w / 2, 86);
  }, [hintText, reduce, revealed]);

  const eraseAt = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 6 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const total = data.length / 4;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 40) cleared += 4;
      }
      if (cleared / total >= 0.38) {
        setRevealed(true);
      }
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-[336px] text-center">
      <div className="relative mx-auto flex h-[112px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#F2C45A]/65 bg-[#FFF7E6] px-4 shadow-md">
        <p
          className="text-[21px] font-semibold leading-tight text-[#4A0E1E]"
          style={{ fontFamily: "var(--font-cormorant), serif" }}
        >
          {dateText}
        </p>
        {venueText && (
          <p
            className="mt-1 text-[13px] font-medium text-[#7A1F2B]"
            style={{ fontFamily: "var(--font-jost), sans-serif" }}
          >
            {venueText}
          </p>
        )}

        {!reduce && !revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              drawingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              eraseAt(e);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) eraseAt(e);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            aria-label={hintText}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
        )}
      </div>

      {!revealed && !reduce && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-2.5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#F2C45A]/45 bg-[#FFF2D6]/10 px-4 text-[13px] font-medium text-[#FFF2D6] hover:bg-[#FFF2D6]/20"
          style={{ fontFamily: "var(--font-jost), sans-serif" }}
          aria-live="polite"
        >
          {lang === "hi" ? revealBtnLabel : revealBtnLabel}
        </button>
      )}
    </div>
  );
}

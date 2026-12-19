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

  const [inView, setInView] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    obs.observe(canvas);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || revealed || !inView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 320;
    const h = 112;
    canvas.width = w;
    canvas.height = h;

    const drawDiya = (cx: number, cy: number) => {
      // Bowl
      ctx.beginPath();
      ctx.moveTo(cx - 17, cy - 2);
      ctx.quadraticCurveTo(cx - 15, cy + 12, cx, cy + 13);
      ctx.quadraticCurveTo(cx + 15, cy + 12, cx + 17, cy - 2);
      ctx.quadraticCurveTo(cx, cy + 5, cx - 17, cy - 2);
      ctx.closePath();
      ctx.fillStyle = "rgba(122, 31, 43, 0.3)";
      ctx.fill();
      // Flame
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.quadraticCurveTo(cx + 6, cy - 12, cx + 4, cy - 4);
      ctx.quadraticCurveTo(cx, cy, cx - 4, cy - 4);
      ctx.quadraticCurveTo(cx - 6, cy - 12, cx, cy - 22);
      ctx.closePath();
      ctx.fillStyle = "rgba(122, 31, 43, 0.34)";
      ctx.fill();
    };

    const paintCard = (foilPattern: CanvasPattern | null) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#DFA93F");
      grad.addColorStop(0.45, "#F6DA86");
      grad.addColorStop(0.55, "#FCEAB4");
      grad.addColorStop(1, "#C9962E");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (foilPattern) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = foilPattern;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Soft sheen sweep
      const sheen = ctx.createLinearGradient(0, 0, w, 0);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0.22)");
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);

      for (const cx of [68, 160, 252]) {
        drawDiya(cx, 46);
      }

      ctx.fillStyle = "#4A0E1E";
      ctx.font = "600 13px var(--font-jost), sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hintText, w / 2, 90);
    };

    const foilImg = new window.Image();
    foilImg.src = "/templates/royal-temple/ui/gold-foil-1024w.webp";
    foilImg.onload = () => {
      if (canvasRef.current !== canvas) return;
      const pattern = ctx.createPattern(foilImg, "repeat");
      paintCard(pattern);
    };
    paintCard(null);
  }, [hintText, reduce, revealed, inView]);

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
      <div
        className="relative mx-auto flex h-[112px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#F2C45A]/65 bg-[#FFF7E6] px-4"
        style={{ boxShadow: "0 14px 34px rgba(74,14,30,.22), inset 0 1px 0 rgba(255,255,255,.5)" }}
      >
        <p className="rt-lead font-semibold text-[#4A0E1E]">
          {dateText}
        </p>
        {venueText && (
          <p className="rt-label mt-1 text-[#7A1F2B]">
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
          className="rt-pill-gold mt-3 min-h-[44px] px-6"
          aria-live="polite"
        >
          {lang === "hi" ? revealBtnLabel : revealBtnLabel}
        </button>
      )}
    </div>
  );
}

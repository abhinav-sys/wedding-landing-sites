"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WeddingData, WeddingRecord } from "@/lib/schema";

type Props = {
  data: WeddingData;
  templateId: WeddingRecord["templateId"];
  paymentStatus: WeddingRecord["paymentStatus"];
  slug: string;
};

const FRAME_W = 390;
const FRAME_H = 844;

/** D15: Live 390x844 preview rendered inside an isolated iframe, scaled to fit. */
export function LivePreview({ data, templateId, paymentStatus, slug }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [scale, setScale] = useState(0.72);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = (rect.width - 24) / FRAME_W;
      const sy = (rect.height - 24) / FRAME_H;
      setScale(Math.max(0.45, Math.min(1, sx, sy)));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const syncDraft = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: "kalash:preview-draft",
        data,
        slug,
        paymentStatus,
      },
      window.location.origin,
    );
  }, [data, paymentStatus, slug]);

  useEffect(() => {
    syncDraft();
  }, [syncDraft]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as { type?: string } | null;
      if (msg?.type === "kalash:preview-ready") {
        syncDraft();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [syncDraft]);

  return (
    <div
      ref={hostRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4EEE4]"
    >
      <div
        className="relative shrink-0 overflow-hidden rounded-[28px] border border-[rgba(28,25,23,0.14)] bg-[#FFF6E5] shadow-[0_18px_40px_rgba(28,25,23,0.16)]"
        style={{
          width: FRAME_W * scale,
          height: FRAME_H * scale,
        }}
      >
        <iframe
          ref={iframeRef}
          src={`/demo/${templateId}?preview=1`}
          title="Live invitation preview"
          width={FRAME_W}
          height={FRAME_H}
          onLoad={syncDraft}
          style={{
            width: FRAME_W,
            height: FRAME_H,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            display: "block",
          }}
        />
      </div>
    </div>
  );
}

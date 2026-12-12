"use client";

import { useEffect, useMemo, useState } from "react";
import { InviteBootstrap } from "@/components/invite/InviteBootstrap";
import { InviteLangRoot } from "@/components/invite/InviteLangRoot";
import { InviteProvider, type Guest, type PublicWedding } from "@/lib/invite";
import type { TemplateId, WeddingData, WeddingRecord } from "@/lib/schema";
import { TEMPLATES } from "@/templates/registry";
import royalTempleMod from "@/templates/royal-temple";
import type { TemplateModule } from "@/templates/types";

royalTempleMod.registerMessages?.();

type Props = {
  wedding?: Pick<WeddingRecord, "id" | "templateId" | "data" | "slug" | "paymentStatus" | "published">;
  data?: WeddingData;
  templateId?: TemplateId;
  showWatermark?: boolean;
  preview?: boolean;
  weddingId?: string;
  slug?: string;
  guest?: Guest;
  initialLang?: "en" | "hi";
  demo?: boolean;
};

export default function WeddingSite({
  wedding, data: dataProp, templateId: templateProp, showWatermark = false, preview: previewProp = false,
  weddingId, slug, guest = null, initialLang = "en", demo = false,
}: Props) {
  const [clientPreview, setClientPreview] = useState(previewProp);
  const preview = previewProp || clientPreview;
  const [draft, setDraft] = useState<{
    data: WeddingData;
    slug?: string;
    paymentStatus?: WeddingRecord["paymentStatus"];
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (new URLSearchParams(window.location.search).get("preview") === "1") {
      setClientPreview(true);
    }
  }, []);

  useEffect(() => {
    if (!preview || typeof window === "undefined") return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as {
        type?: string;
        data?: WeddingData;
        slug?: string;
        paymentStatus?: WeddingRecord["paymentStatus"];
      } | null;
      if (msg?.type === "kalash:preview-draft" && msg.data) {
        setDraft({
          data: msg.data,
          slug: msg.slug,
          paymentStatus: msg.paymentStatus,
        });
      }
    };
    window.addEventListener("message", onMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "kalash:preview-ready" }, window.location.origin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, [preview]);

  const data = draft?.data || dataProp || wedding?.data;
  const templateId = templateProp || wedding?.templateId || "royal-temple";
  const liveSlug = draft?.slug || slug || wedding?.slug || `demo-${templateId}`;
  const effectiveWatermark =
    draft?.paymentStatus !== undefined ? draft.paymentStatus !== "paid" : showWatermark;
  const [mod, setMod] = useState<TemplateModule | null>(() =>
    templateId === "royal-temple" ? royalTempleMod : null,
  );

  useEffect(() => {
    if (templateId === "royal-temple") {
      royalTempleMod.registerMessages?.();
      setMod(royalTempleMod);
      return;
    }
    let alive = true;
    void TEMPLATES[templateId]().then((loaded) => {
      if (!alive) return;
      loaded.registerMessages?.();
      setMod(loaded);
    });
    return () => { alive = false; };
  }, [templateId]);

  const publicWedding = useMemo<PublicWedding>(() => wedding ? {
    id: wedding.id, slug: wedding.slug, templateId: wedding.templateId,
    data: wedding.data, paymentStatus: wedding.paymentStatus, published: wedding.published,
  } : {
    id: weddingId || `preview-${templateId}`, slug: liveSlug, templateId,
    data: data || ({} as WeddingData), paymentStatus: "unpaid", published: false,
  }, [wedding, weddingId, templateId, liveSlug, data]);

  if (!data) {
    return <div className="flex min-h-[60vh] items-center justify-center bg-[#FDFBF7] p-8 text-[#3E2723]"><p>Wedding content unavailable.</p></div>;
  }

  const activeMod = templateId === "royal-temple" ? royalTempleMod : mod;
  const Render = activeMod?.Render;
  return (
    <InviteProvider value={{
      wedding: publicWedding, templateId, slug: liveSlug, preview, demo, guest,
      initialLang: guest?.language || data.defaultLanguage || initialLang,
    }}>
      <InviteLangRoot>
        <InviteBootstrap />
        {Render ? (
          <Render wedding={wedding} data={data} templateId={templateId} showWatermark={effectiveWatermark} preview={preview} weddingId={weddingId} slug={liveSlug} />
        ) : (
          <div className="flex min-h-[40vh] items-center justify-center bg-[#FDFBF7] text-sm text-[#6B4A45]">Loading invitation…</div>
        )}
      </InviteLangRoot>
    </InviteProvider>
  );
}

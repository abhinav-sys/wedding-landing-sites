"use client";

import WeddingSite from "@/components/wedding/WeddingSite";
import type { WeddingData, WeddingRecord } from "@/lib/schema";

type Props = {
  data: WeddingData;
  templateId: WeddingRecord["templateId"];
  paymentStatus: WeddingRecord["paymentStatus"];
  slug: string;
};

export function LivePreview({ data, templateId, paymentStatus, slug }: Props) {
  return (
    <div className="h-full overflow-auto rounded-sm border border-gold/20 bg-ivory shadow-glow">
      <WeddingSite
        data={data}
        templateId={templateId}
        preview
        showWatermark={paymentStatus !== "paid"}
        slug={slug}
        wedding={{
          id: "preview",
          data,
          templateId,
          slug,
          paymentStatus,
          published: false,
        }}
      />
    </div>
  );
}

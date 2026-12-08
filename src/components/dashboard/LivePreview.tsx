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
    <div
      className="relative h-full w-full overflow-hidden bg-[#FFF6E5]"
      style={{ transform: "translateZ(0)" }}
    >
      <div className="h-full w-full overflow-y-auto overflow-x-hidden">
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
    </div>
  );
}

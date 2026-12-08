import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { formatWeddingDate } from "@/lib/utils";

export const OG_SIZE = { width: 1200, height: 630 };

let cachedTempleUri: string | null = null;

async function getTempleDataUri(): Promise<string | null> {
  if (cachedTempleUri) return cachedTempleUri;
  try {
    const file = path.join(
      process.cwd(),
      "public",
      "templates",
      "royal-temple",
      "layers",
      "s1-temple-og.png",
    );
    const buf = await fs.readFile(file);
    cachedTempleUri = `data:image/png;base64,${buf.toString("base64")}`;
    return cachedTempleUri;
  } catch {
    return null;
  }
}

export async function renderWeddingOgCard({
  groomName,
  brideName,
  weddingDate,
  venueName,
}: {
  groomName: string;
  brideName: string;
  weddingDate: string;
  venueName?: string;
}) {
  const templeUri = await getTempleDataUri();
  const formattedDate = formatWeddingDate(weddingDate);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(155deg, #FFF6E5 0%, #F9DCC6 58%, #EED0B5 100%)",
          color: "#4A0E1E",
          padding: 44,
        }}
      >
        {/* Outer gold frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            border: "2px solid #B8801A",
            borderRadius: 24,
            background: "rgba(255, 252, 245, 0.88)",
            padding: "48px 56px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              maxWidth: 660,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 20,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: "#8A5F0E",
                fontWeight: 600,
              }}
            >
              WEDDING INVITATION
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 72,
                lineHeight: 1.04,
                fontWeight: 600,
                marginTop: 18,
                color: "#4A0E1E",
              }}
            >
              {`${groomName} & ${brideName}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                marginTop: 22,
                color: "#7A1F2B",
              }}
            >
              {formattedDate}
            </div>
            {venueName && (
              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  marginTop: 10,
                  color: "#57403B",
                }}
              >
                {venueName}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              width: 360,
              height: 360,
              borderRadius: 180,
              border: "2px solid rgba(184, 128, 26, 0.55)",
              background: "linear-gradient(180deg, #F5E0EC 0%, #FADBC8 60%, #FFF6E5 100%)",
              overflow: "hidden",
              paddingTop: 48,
            }}
          >
            {templeUri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={templeUri}
                width={340}
                height={256}
                alt="Royal Temple artwork"
                style={{ objectFit: "contain" }}
              />
            ) : (
              <div style={{ fontSize: 64, color: "#7A1F2B" }}>❖</div>
            )}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}

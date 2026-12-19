import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#14352C",
          color: "#F7F1E4",
          padding: 72,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, color: "#C5A059" }}>KALASH · कलश</div>
        <div style={{ fontSize: 72, marginTop: 24 }}>Wedding websites</div>
        <div style={{ fontSize: 36, marginTop: 12, color: "#E7D3A1" }}>From ₹299 — GST included · RSVP · WhatsApp</div>
      </div>
    ),
    size,
  );
}

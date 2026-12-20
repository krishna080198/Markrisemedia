import { ImageResponse } from "next/og";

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
          justifyContent: "space-between",
          backgroundColor: "#0F0E0F",
          backgroundImage:
            "radial-gradient(circle at 85% 50%, rgba(232,39,42,0.38) 0%, rgba(90,16,19,0.28) 38%, rgba(15,14,15,1) 72%)",
          padding: 72,
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: 8,
            color: "#E8272A",
            fontWeight: 700,
          }}
        >
          MARKRISE MEDIA · NOIDA & DELHI NCR
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 0.92 }}>
            BOOST
          </div>
          <div
            style={{
              fontSize: 96,
              fontWeight: 900,
              lineHeight: 0.92,
              color: "#E8272A",
            }}
          >
            YOUR BRAND.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(255,255,255,0.14)",
            paddingTop: 28,
            fontSize: 24,
            color: "#929292",
          }}
        >
          <span>Likes ≠ Leads.</span>
          <span style={{ color: "#FFFFFF" }}>+91 79833 84797</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

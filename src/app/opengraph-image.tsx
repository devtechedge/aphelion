import { ImageResponse } from "next/og";

export const alt = "Aphelion: an interactive orbital mechanics observation deck";
export const size = { width: 1280, height: 640 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #05070f 0%, #0a1020 55%, #1a1420 100%)",
          color: "#e8edf5",
          fontFamily: "sans-serif",
          padding: 48,
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: 2, color: "#ffb36b" }}>
          APHELION
        </div>
        <div style={{ fontSize: 30, marginTop: 16, color: "#7fd8ff" }}>
          Orbital mechanics observation deck
        </div>
        <div style={{ fontSize: 22, marginTop: 40, color: "#9fb0c8", maxWidth: 900, textAlign: "center" }}>
          Fly a probe across a fully procedural solar system with real Hohmann transfers.
        </div>
      </div>
    ),
    { ...size },
  );
}

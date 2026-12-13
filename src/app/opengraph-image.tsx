import { ImageResponse } from "next/og";

export const alt = "Rabbit Hole — Follow a thought. Find a whole world.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#f7f5ed",
        color: "#253b32",
        padding: 72,
        position: "relative",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -1 }}>
        rabbit hole<span style={{ color: "#dc6943", marginLeft: 8 }}>↗</span>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 84,
          lineHeight: 1.05,
          letterSpacing: -4,
          marginTop: 80,
          width: 710,
        }}
      >
        Follow a thought.
        <br />
        Find a whole world.
      </div>
      <div style={{ display: "flex", marginTop: 36, fontSize: 25, color: "#6b756a" }}>
        Explore. Connect. Make it your own.
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 50,
          top: 135,
          width: 280,
          height: 280,
          borderRadius: 140,
          border: "1px solid #d7d9ca",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 95,
          top: 180,
          width: 190,
          height: 190,
          borderRadius: 95,
          border: "1px solid #d7d9ca",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 135,
          top: 220,
          width: 110,
          height: 110,
          borderRadius: 55,
          background: "#dc6943",
          color: "#fffaf0",
          fontSize: 70,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        ?
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 60,
          top: 145,
          width: 24,
          height: 24,
          borderRadius: 12,
          background: "#a5af7e",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 285,
          top: 365,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: "#d4aa64",
        }}
      />
    </div>,
    size,
  );
}

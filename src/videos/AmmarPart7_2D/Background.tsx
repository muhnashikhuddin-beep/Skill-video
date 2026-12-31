import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { AP7_COLORS } from "./theme";

/**
 * Latar belakang editorial hangat (hanya dipakai pada adegan kutipan hadis & EndCard Tamat).
 * Adegan cerita utama memakai visual full-screen 1080×1920 tanpa kertas lucek.
 */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: AP7_COLORS.bg, overflow: "hidden" }}>
      <Img
        src={staticFile("images/bg_kertas_kosong.jpg")}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.3,
          mixBlendMode: "multiply",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 34%, rgba(255,253,249,0.72) 0%, rgba(247,244,238,0.45) 55%, rgba(226,217,199,0.52) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 56,
          right: 56,
          bottom: 56,
          left: 56,
          border: `1.5px solid ${AP7_COLORS.borderStrong}`,
          opacity: 0.42,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

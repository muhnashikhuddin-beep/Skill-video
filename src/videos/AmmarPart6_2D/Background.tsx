import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { AP6_COLORS } from "./theme";

/**
 * Latar editorial warm off-white (#F7F4EE) dengan tekstur kertas halus
 * dan bingkai ganda tipis di luar safe zone (sesuai 2d-edukasi.md).
 */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: AP6_COLORS.bg,
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("images/bg_kertas_kosong.jpg")}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.4,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      {/* Vignette hangat amat halus untuk kedalaman editorial */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(255,252,245,0) 58%, rgba(164,136,96,0.12) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Bingkai garis ganda tipis editorial */}
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 40,
          bottom: 40,
          left: 40,
          border: `1.5px solid ${AP6_COLORS.border}`,
          opacity: 0.72,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 50,
          right: 50,
          bottom: 50,
          left: 50,
          border: `1px solid ${AP6_COLORS.highlight}`,
          opacity: 0.35,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

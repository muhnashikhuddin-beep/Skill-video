import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader } from "../Background";
import { AnimatedCoolFireBg } from "../components/AnimatedCoolFireBg";
import { NIB2_COLORS, NIB2_FONTS, NIB2_KITAB_COVERS, NIB2_MOTION, NIB2_SCENES } from "../theme";

/**
 * Scene 01 — Kilas Balik Part 1 (0.00 -> 12.60s, 378f).
 * Menggunakan AnimatedCoolFireBg full-screen dengan sampul Al-Hushun Al-Hamidiyah
 * muncul halus saat narator menyebut nama kitab di 4.72s.
 */
export const Scene01Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.recap.startSec + frame / fps;

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB2_MOTION.springCalm,
  });

  const bookSpring = spring({
    frame: Math.max(0, Math.round((absSec - 4.5) * fps)),
    fps,
    config: NIB2_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      <AnimatedCoolFireBg bottomVignetteOpacity={0.82} />
      <SceneHeader
        sceneNumber={NIB2_SCENES.recap.number}
        sceneLabel={NIB2_SCENES.recap.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 200,
          left: 80,
          right: 80,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 18}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "6px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(92, 225, 230, 0.16)",
            border: "1.5px solid rgba(92, 225, 230, 0.45)",
            fontFamily: NIB2_FONTS.sans,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: NIB2_COLORS.coolCyan,
          }}
        >
          Part 2 &bull; Tamat
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: NIB2_FONTS.serif,
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.2,
            color: "#FFF8EB",
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          }}
        >
          Jawaban untuk{" "}
          <span style={{ color: NIB2_COLORS.coolCyan }}>Sains Modern</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: NIB2_FONTS.sans,
            fontSize: 25,
            fontWeight: 600,
            color: "rgba(255, 244, 220, 0.88)",
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}
        >
          Mukjizat Nabi Ibrahim AS &bull; Lanjutan Bedah Ilmu Kalam
        </div>
      </div>

      {/* Kartu mini Al-Hushun Al-Hamidiyah muncul saat disebut di 4.5s */}
      {absSec >= 4.5 && (
        <div
          style={{
            position: "absolute",
            right: 80,
            top: 520,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: bookSpring,
            transform: `translateY(${(1 - bookSpring) * 20}px) scale(${0.92 + 0.08 * bookSpring})`,
          }}
        >
          <div
            style={{
              width: 196,
              height: 284,
              borderRadius: 12,
              overflow: "hidden",
              border: `3px solid ${NIB2_COLORS.gold}`,
              boxShadow: "0 20px 44px rgba(0,0,0,0.7)",
              backgroundColor: "#241914",
            }}
          >
            <Img
              src={staticFile(NIB2_KITAB_COVERS.husun)}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(6,13,24,0.84)",
              border: `1px solid ${NIB2_COLORS.gold}`,
              fontFamily: NIB2_FONTS.serif,
              fontSize: 18,
              fontWeight: 700,
              color: "#FFF6E5",
              whiteSpace: "nowrap",
            }}
          >
            Al-Hushun Al-Hamidiyah
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

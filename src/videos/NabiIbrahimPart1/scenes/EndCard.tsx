import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_MOTION,
  NIB1_SAFE_ZONE,
} from "../theme";

/**
 * EndCard — Rujukan Utama Kitab Al-Hushun Al-Hamidiyah & Bersambung ke Part 2.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber="RUJUKAN UTAMA"
        sceneLabel="Bersambung ke Part 2"
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top + 40,
          left: NIB1_SAFE_ZONE.left,
          right: NIB1_SAFE_ZONE.right,
          bottom: NIB1_SAFE_ZONE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          opacity: cardSpring,
          transform: `translateY(${(1 - cardSpring) * 18}px)`,
        }}
      >
        {/* Sampul kitab rujukan utama (268×386, border emas 3px) */}
        <div
          style={{
            width: 268,
            height: 386,
            borderRadius: 14,
            overflow: "hidden",
            border: `3px solid ${NIB1_COLORS.gold}`,
            boxShadow: "0 22px 46px rgba(30,30,30,0.22)",
            backgroundColor: "#241914",
          }}
        >
          <Img
            src={staticFile(NIB1_KITAB_ASSETS.coverHusun)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: NIB1_COLORS.accent,
            }}
          >
            Rujukan Utama
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: NIB1_FONTS.serif,
              fontSize: 44,
              fontWeight: 700,
              color: NIB1_COLORS.text,
            }}
          >
            Kitab Al-Hushun Al-Hamidiyah
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: NIB1_FONTS.sans,
              fontSize: 26,
              color: NIB1_COLORS.muted,
            }}
          >
            Syaikh Husain al-Jisr &bull; Hlm. 74–76
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            padding: "16px 36px",
            borderRadius: 999,
            backgroundColor: NIB1_COLORS.secondary,
            color: "#FFFDF8",
            fontFamily: NIB1_FONTS.sans,
            fontSize: 28,
            fontWeight: 800,
            boxShadow: "0 12px 26px rgba(74,93,110,0.24)",
          }}
        >
          Bersambung ke Part 2
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_SAFE_ZONE,
  AP6_TOTAL_SCENES,
} from "./theme";

export interface FullScreenHeaderProps {
  sceneNumber: string;
  sceneLabel: string;
  sceneStartFrame: number;
  tone?: "dark-text" | "light-text";
  children?: React.ReactNode;
}

/**
 * Header minimalis di dalam safe zone atas untuk adegan full-screen 1080×1920
 * tanpa background kertas lucek.
 */
export const FullScreenHeader: React.FC<FullScreenHeaderProps> = ({
  sceneNumber,
  sceneLabel,
  sceneStartFrame,
  tone = "dark-text",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(
    1,
    Math.max(0, (sceneStartFrame + frame) / durationInFrames)
  );

  const isLight = tone === "light-text";
  const kickerColor = isLight ? "#F6E2A8" : AP6_COLORS.accent;
  const numColor = isLight ? "#FFF9EC" : AP6_COLORS.text;
  const mutedColor = isLight ? "rgba(255,249,236,0.72)" : AP6_COLORS.textSecondary;
  const trackBg = isLight ? "rgba(255,249,236,0.22)" : "rgba(30,29,27,0.14)";
  const barFill = isLight ? AP6_COLORS.highlight : AP6_COLORS.accent;

  return (
    <div
      style={{
        position: "absolute",
        top: AP6_SAFE_ZONE.top,
        left: AP6_SAFE_ZONE.left,
        right: AP6_SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        zIndex: 15,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.kicker,
            fontWeight: 700,
            letterSpacing: "0.13em",
            textTransform: "uppercase",
            color: kickerColor,
          }}
        >
          Ammar bin Yasir · Part 6 — {sceneLabel}
        </span>

        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.label,
            fontWeight: 600,
            color: mutedColor,
            flexShrink: 0,
          }}
        >
          <span style={{ color: numColor }}>{sceneNumber}</span>
          <span> / </span>
          {AP6_TOTAL_SCENES}
        </span>
      </div>

      <div
        style={{
          width: "100%",
          height: 3,
          backgroundColor: trackBg,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            backgroundColor: barFill,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `${progress * 100}%`,
            top: 0,
            width: 12,
            height: "100%",
            backgroundColor: AP6_COLORS.highlight,
            transform: "translateX(-100%)",
          }}
        />
      </div>

      {children}
    </div>
  );
};

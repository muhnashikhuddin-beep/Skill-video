import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_TOTAL_SCENES,
} from "./theme";

export interface SceneFrameProps {
  sceneNumber: string;
  sceneLabel: string;
  sceneStartFrame: number;
  sceneDurationInFrames: number;
  align?: "top" | "center" | "space-between";
  children: React.ReactNode;
}

/**
 * Wrapper safe zone standar 2d-edukasi.md:
 * Margin atas 160px, kiri/kanan 80px, bawah 280px (+ ruang khusus subtitle/watermark).
 */
export const SceneFrame: React.FC<SceneFrameProps> = ({
  sceneNumber,
  sceneLabel,
  sceneStartFrame,
  sceneDurationInFrames,
  align = "space-between",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const globalFrame = sceneStartFrame + frame;
  const progress = Math.min(1, Math.max(0, globalFrame / durationInFrames));

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const fadeOut = interpolate(
    frame,
    [Math.max(0, sceneDurationInFrames - 10), sceneDurationInFrames],
    [1, 0.9],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: AP6_MOTION.easeOut,
    }
  );

  const justifyContent: React.CSSProperties["justifyContent"] =
    align === "center"
      ? "center"
      : align === "top"
        ? "flex-start"
        : "space-between";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        paddingTop: AP6_SAFE_ZONE.top,
        paddingRight: AP6_SAFE_ZONE.right,
        paddingBottom: AP6_SAFE_ZONE.bottom + AP6_SAFE_ZONE.subtitleReserve,
        paddingLeft: AP6_SAFE_ZONE.left,
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        fontFamily: AP6_FONTS.sans,
        color: AP6_COLORS.text,
      }}
    >
      {/* Header editorial minimalis */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          marginBottom: 24,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.13em",
              textTransform: "uppercase",
              color: AP6_COLORS.accent,
            }}
          >
            Ammar bin Yasir · Part 6 — {sceneLabel}
          </span>

          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.label,
              fontWeight: 600,
              color: AP6_COLORS.textSecondary,
              letterSpacing: "0.04em",
              flexShrink: 0,
            }}
          >
            <span style={{ color: AP6_COLORS.text }}>{sceneNumber}</span>
            <span style={{ color: AP6_COLORS.borderStrong }}> / </span>
            {AP6_TOTAL_SCENES}
          </span>
        </div>

        {/* Garis progres horizontal tipis */}
        <div
          style={{
            width: "100%",
            height: 3,
            backgroundColor: AP6_COLORS.border,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: AP6_COLORS.accent,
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
      </div>

      {/* Konten adegan */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent,
          opacity: fadeIn * fadeOut,
        }}
      >
        {children}
      </div>
    </div>
  );
};

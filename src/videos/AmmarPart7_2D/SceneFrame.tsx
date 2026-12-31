import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SAFE_ZONE,
  AP7_TOTAL_SCENES,
} from "./theme";

export interface SceneFrameProps {
  sceneNumber: string;
  sceneLabel: string;
  sceneStartFrame: number;
  sceneDurationInFrames: number;
  align?: "center" | "flex-start" | "space-between";
  children: React.ReactNode;
}

/**
 * Bingkai safe zone editorial untuk adegan hadis/kutipan Arab (Scenes 04 & 05).
 */
export const SceneFrame: React.FC<SceneFrameProps> = ({
  sceneNumber,
  sceneLabel,
  sceneStartFrame,
  sceneDurationInFrames,
  align = "flex-start",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });

  const fadeOut = interpolate(
    frame,
    [sceneDurationInFrames - 8, sceneDurationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const progress = Math.min(
    1,
    Math.max(0, (sceneStartFrame + frame) / durationInFrames)
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        paddingTop: AP7_SAFE_ZONE.top,
        paddingBottom: AP7_SAFE_ZONE.bottom + AP7_SAFE_ZONE.subtitleReserve,
        paddingLeft: AP7_SAFE_ZONE.left,
        paddingRight: AP7_SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        opacity: fadeIn * fadeOut,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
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
              fontFamily: AP7_FONTS.sans,
              fontSize: AP7_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.13em",
              textTransform: "uppercase",
              color: AP7_COLORS.accent,
            }}
          >
            Ammar bin Yasir · Part 7 — {sceneLabel}
          </span>
          <span
            style={{
              fontFamily: AP7_FONTS.sans,
              fontSize: AP7_FONT_SIZES.label,
              fontWeight: 600,
              color: AP7_COLORS.textSecondary,
              flexShrink: 0,
            }}
          >
            <span style={{ color: AP7_COLORS.text }}>{sceneNumber}</span>
            <span> / </span>
            {AP7_TOTAL_SCENES}
          </span>
        </div>

        <div
          style={{
            width: "100%",
            height: 3,
            backgroundColor: "rgba(30,29,27,0.14)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: AP7_COLORS.accent,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: `${progress * 100}%`,
              top: 0,
              width: 12,
              height: "100%",
              backgroundColor: AP7_COLORS.highlight,
              transform: "translateX(-100%)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: align,
        }}
      >
        {children}
      </div>
    </div>
  );
};

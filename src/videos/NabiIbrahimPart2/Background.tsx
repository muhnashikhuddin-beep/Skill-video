import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { NIB2_COLORS, NIB2_FONTS, NIB2_SAFE_ZONE } from "./theme";

export const EditorialBg: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: NIB2_COLORS.paperBg,
      backgroundImage:
        "radial-gradient(circle at 18% 12%, rgba(212,180,117,0.14) 0%, transparent 45%), radial-gradient(circle at 84% 86%, rgba(184,93,67,0.08) 0%, transparent 50%)",
    }}
  />
);

export const SceneHeader: React.FC<{
  sceneNumber: string;
  sceneLabel: string;
  tone: "dark" | "light";
}> = ({ sceneNumber, sceneLabel, tone }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isDark = tone === "dark";

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${progress * 100}%`,
          height: 8,
          backgroundColor: isDark ? NIB2_COLORS.coolCyan : NIB2_COLORS.accent,
          zIndex: 30,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top - 52,
          left: NIB2_SAFE_ZONE.left,
          right: NIB2_SAFE_ZONE.right,
          display: "flex",
          alignItems: "center",
          zIndex: 25,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: isDark
              ? "rgba(6, 13, 24, 0.72)"
              : "rgba(255, 253, 248, 0.92)",
            border: isDark
              ? "1.5px solid rgba(92, 225, 230, 0.42)"
              : `1.5px solid ${NIB2_COLORS.border}`,
          }}
        >
          <span
            style={{
              fontFamily: NIB2_FONTS.sans,
              fontSize: 21,
              fontWeight: 800,
              color: isDark ? NIB2_COLORS.coolCyan : NIB2_COLORS.accent,
              letterSpacing: "0.06em",
            }}
          >
            {sceneNumber}
          </span>
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              backgroundColor: isDark ? "rgba(255,255,255,0.45)" : NIB2_COLORS.muted,
            }}
          />
          <span
            style={{
              fontFamily: NIB2_FONTS.sans,
              fontSize: 23,
              fontWeight: 600,
              color: isDark ? "#FFF4DF" : NIB2_COLORS.text,
            }}
          >
            {sceneLabel}
          </span>
        </div>
      </div>
    </>
  );
};

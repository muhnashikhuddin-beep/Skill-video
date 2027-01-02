import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { NIB1_COLORS, NIB1_FONT_SIZES, NIB1_FONTS, NIB1_SAFE_ZONE } from "./theme";

interface FullScreenHeaderProps {
  sceneNumber: string;
  sceneLabel: string;
  tone?: "dark" | "light";
}

export const FullScreenHeader: React.FC<FullScreenHeaderProps> = ({
  sceneNumber,
  sceneLabel,
  tone = "dark",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isDark = tone === "dark";

  return (
    <>
      {/* Progress bar di tepi atas */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${progress * 100}%`,
          height: 8,
          backgroundColor: isDark ? NIB1_COLORS.flameGold : NIB1_COLORS.accent,
          zIndex: 30,
        }}
      />

      {/* Badge adegan terkunci di lapisan layar (tidak ikut pan/zoom kamera) */}
      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top - 52,
          left: NIB1_SAFE_ZONE.left,
          right: NIB1_SAFE_ZONE.right,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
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
              ? "rgba(14, 22, 33, 0.72)"
              : "rgba(255, 253, 248, 0.92)",
            border: isDark
              ? "1.5px solid rgba(255, 212, 121, 0.42)"
              : `1.5px solid ${NIB1_COLORS.border}`,
          }}
        >
          <span
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: 21,
              fontWeight: 800,
              color: isDark ? NIB1_COLORS.flameGold : NIB1_COLORS.accent,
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
              backgroundColor: isDark ? "rgba(255,255,255,0.45)" : NIB1_COLORS.muted,
            }}
          />
          <span
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: NIB1_FONT_SIZES.kicker - 2,
              fontWeight: 600,
              color: isDark ? "#FFF4DF" : NIB1_COLORS.text,
            }}
          >
            {sceneLabel}
          </span>
        </div>
      </div>
    </>
  );
};

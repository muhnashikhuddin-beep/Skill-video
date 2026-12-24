import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { CANVAS, COLORS, FONTS, SAFE_ZONE } from "../../config/theme";

export interface WuduPaperBackgroundProps {
  children: React.ReactNode;
}

/**
 * Latar kertas hangat #F7F4EE dengan tekstur SVG inline ringan
 * dan safe zone Reels/Shorts (1080×1920).
 */
export const WuduPaperBackground: React.FC<WuduPaperBackgroundProps> = ({
  children,
}) => {
  const rawId = useId().replace(/:/g, "");
  const paperFilterId = `wudu-paper-${rawId}`;
  const grainFilterId = `wudu-grain-${rawId}`;
  const vignetteId = `wudu-vignette-${rawId}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        color: COLORS.textPrimary,
        fontFamily: FONTS.sans,
        paddingTop: SAFE_ZONE.top,
        paddingRight: SAFE_ZONE.right,
        paddingBottom: SAFE_ZONE.bottom,
        paddingLeft: SAFE_ZONE.left,
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <svg
        width={CANVAS.width}
        height={CANVAS.height}
        viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <defs>
          <filter
            id={paperFilterId}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.013 0.016"
              numOctaves={4}
              seed={11}
              result="noise"
            />
            <feDiffuseLighting
              in="noise"
              lightingColor="#FFFDF8"
              surfaceScale={1.4}
              result="lighting"
            >
              <feDistantLight azimuth={52} elevation={64} />
            </feDiffuseLighting>
          </filter>
          <filter
            id={grainFilterId}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves={2}
              seed={5}
              stitchTiles="stitch"
              result="grain"
            />
            <feColorMatrix type="saturate" values="0" in="grain" />
          </filter>
          <radialGradient id={vignetteId} cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="rgba(120, 102, 78, 0)" />
            <stop offset="65%" stopColor="rgba(120, 102, 78, 0)" />
            <stop offset="100%" stopColor="rgba(120, 102, 78, 0.14)" />
          </radialGradient>
        </defs>

        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          fill={COLORS.background}
        />
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          filter={`url(#${paperFilterId})`}
          opacity={0.3}
          style={{ mixBlendMode: "multiply" }}
        />
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          filter={`url(#${grainFilterId})`}
          opacity={0.03}
          style={{ mixBlendMode: "multiply" }}
        />
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          fill={`url(#${vignetteId})`}
        />
      </svg>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          minHeight: 0,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

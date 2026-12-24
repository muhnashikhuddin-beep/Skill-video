import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CANVAS,
  COLORS,
  FONTS,
  FONT_SIZES,
  FONT_WEIGHTS,
  MOTION,
  SAFE_ZONE,
  TOTAL_SCENES,
} from "../config/theme";

export interface SlideLayoutProps {
  /** Nomor indeks singkat adegan, contoh: "01" */
  sceneNumber: string;
  /** Konten utama di dalam safe zone */
  children: React.ReactNode;
  /** Perataan vertikal konten */
  align?: "top" | "center" | "space-between";
  /** Tampilkan garis progres global tipis di tepi atas safe zone */
  showProgress?: boolean;
  /** Indeks frame awal adegan pada timeline global (untuk progres bar) */
  sceneStartFrame?: number;
  /** Durasi frame adegan untuk transisi masuk/keluar lembut */
  sceneDurationInFrames?: number;
  /** Aktifkan fade-in / fade-out lembut tanpa celah hitam */
  animateOpacity?: boolean;
}

/**
 * Layout standar 1080x1920 px dengan safe zone Reels/Shorts:
 * Atas 120px | Kiri & Kanan 72px | Bawah 200px.
 * Latar memakai tekstur kertas sedikit kusut (subtle crumpled paper) hangat #F7F4EE
 * berbasis SVG inline murni (<feTurbulence> + <feDiffuseLighting> + vignette tepi tipis).
 */
export const SlideLayout: React.FC<SlideLayoutProps> = ({
  sceneNumber,
  children,
  align = "space-between",
  showProgress = true,
  sceneStartFrame = 0,
  sceneDurationInFrames,
  animateOpacity = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rawId = useId().replace(/:/g, "");
  const paperFilterId = `paper-crumple-${rawId}`;
  const grainFilterId = `paper-grain-${rawId}`;
  const vignetteId = `paper-vignette-${rawId}`;

  const localDuration = sceneDurationInFrames ?? durationInFrames;
  const globalFrame = sceneStartFrame + frame;
  const totalProgress = Math.min(1, Math.max(0, globalFrame / durationInFrames));

  const fadeIn = animateOpacity
    ? interpolate(frame, [0, MOTION.fadeFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: MOTION.easeOutCubic,
      })
    : 1;

  // Fade-out ringan hanya di akhir agar sambungan antar Sequence tetap terang
  const fadeOut = animateOpacity
    ? interpolate(
        frame,
        [Math.max(0, localDuration - 12), localDuration],
        [1, 0.92],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.quad),
        },
      )
    : 1;

  const contentOpacity = fadeIn * fadeOut;

  const justifyContent: React.CSSProperties["justifyContent"] =
    align === "center"
      ? "center"
      : align === "top"
        ? "flex-start"
        : "space-between";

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
      {/* Lapisan tekstur kertas kusut halus (SVG inline murni, tanpa gambar eksternal) */}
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
          {/* Tekstur lipatan kertas lembut */}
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
              seed={7}
              result="noise"
            />
            <feDiffuseLighting
              in="noise"
              lightingColor="#FFFDF8"
              surfaceScale={1.5}
              result="lighting"
            >
              <feDistantLight azimuth={52} elevation={62} />
            </feDiffuseLighting>
          </filter>

          {/* Serat kertas sangat halus */}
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
              seed={3}
              stitchTiles="stitch"
              result="grain"
            />
            <feColorMatrix type="saturate" values="0" in="grain" />
          </filter>

          {/* Vignette tepi tipis bernuansa hangat */}
          <radialGradient
            id={vignetteId}
            cx="50%"
            cy="48%"
            r="72%"
            fx="50%"
            fy="48%"
          >
            <stop offset="0%" stopColor="rgba(120, 102, 78, 0)" />
            <stop offset="62%" stopColor="rgba(120, 102, 78, 0)" />
            <stop offset="100%" stopColor="rgba(120, 102, 78, 0.16)" />
          </radialGradient>
        </defs>

        {/* Warna dasar kertas hangat */}
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          fill={COLORS.background}
        />

        {/* Lipatan kertas halus (opasitas rendah agar kontras teks & Amiri tetap tajam) */}
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          filter={`url(#${paperFilterId})`}
          opacity={0.34}
          style={{ mixBlendMode: "multiply" }}
        />

        {/* Serat halus permukaan kertas */}
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          filter={`url(#${grainFilterId})`}
          opacity={0.035}
          style={{ mixBlendMode: "multiply" }}
        />

        {/* Vignette lembut di tepi kanvas */}
        <rect
          x={0}
          y={0}
          width={CANVAS.width}
          height={CANVAS.height}
          fill={`url(#${vignetteId})`}
        />
      </svg>

      {/* Header minimal: nomor adegan + garis progres tipis */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 28,
          marginBottom: 48,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semibold,
            color: COLORS.accent,
            letterSpacing: "0.06em",
            lineHeight: 1,
          }}
        >
          {sceneNumber}
        </span>

        {showProgress && (
          <div
            style={{
              flex: 1,
              height: 6,
              backgroundColor: COLORS.surfaceSubtle,
              borderRadius: 999,
              overflow: "hidden",
              border: `1px solid ${COLORS.lineSubtle}`,
            }}
          >
            <div
              style={{
                width: `${totalProgress * 100}%`,
                height: "100%",
                backgroundColor: COLORS.accent,
                borderRadius: 999,
              }}
            />
          </div>
        )}

        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.regular,
            color: COLORS.textSecondary,
            lineHeight: 1,
          }}
        >
          {TOTAL_SCENES}
        </span>
      </div>

      {/* Area konten utama */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent,
          opacity: contentOpacity,
          width: "100%",
          minHeight: 0,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

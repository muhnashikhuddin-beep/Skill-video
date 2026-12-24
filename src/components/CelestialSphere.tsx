import React from "react";
import { COLORS, FONTS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { AngleArc } from "./AngleArc";

export interface CelestialSphereProps {
  /** Ukuran lebar/tinggi SVG */
  size?: number;
  /** Progres gambar lingkaran utama 0..1 */
  drawProgress?: number;
  /** Progres gambar garis lintang & sumbu 0..1 */
  gridProgress?: number;
  /** Kemiringan sumbu bumi/bola langit dalam derajat */
  axisTiltDeg?: number;
  /** Sudut lintang titik pengamat dalam derajat (0 = khatulistiwa) */
  latitudeDeg?: number;
  /** Tampilkan busur sudut lintang */
  showLatitudeArc?: boolean;
  /** Label titik/garis lintang (font selalu >= 36px) */
  latitudeLabel?: string;
}

/**
 * Diagram SVG murni bola bumi / bola langit dengan garis lintang, ekuator,
 * sumbu rotasi, dan sudut lintang berparameter.
 */
export const CelestialSphere: React.FC<CelestialSphereProps> = ({
  size = 760,
  drawProgress = 1,
  gridProgress = 1,
  axisTiltDeg = 23.4,
  latitudeDeg = 30,
  showLatitudeArc = true,
  latitudeLabel,
}) => {
  const viewBoxSize = 760;
  const cx = viewBoxSize / 2;
  const cy = viewBoxSize / 2;
  const r = 240;

  const circumference = 2 * Math.PI * r;
  const clampedDraw = Math.max(0, Math.min(1, drawProgress));
  const clampedGrid = Math.max(0, Math.min(1, gridProgress));

  const latRad = (latitudeDeg * Math.PI) / 180;
  const latYOffset = -r * Math.sin(latRad);
  const latRx = r * Math.cos(latRad);
  const latRy = Math.max(10, latRx * 0.22);

  // Titik pengamat pada tepi kanan lingkaran lintang
  const observerX = cx + latRx;
  const observerY = cy + latYOffset;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      style={{ overflow: "visible", display: "block" }}
    >
      {/* Bayangan halus latar lingkaran */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={COLORS.surfaceSubtle}
        opacity={clampedDraw * 0.85}
      />

      <g transform={`rotate(${-axisTiltDeg} ${cx} ${cy})`}>
        {/* Sumbu rotasi Utara-Selatan */}
        <line
          x1={cx}
          y1={cy - r - 64}
          x2={cx}
          y2={cy + r + 64}
          stroke={COLORS.textSecondary}
          strokeWidth={4}
          strokeDasharray="12 10"
          opacity={clampedGrid}
        />

        {/* Garis khatulistiwa */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={r}
          ry={r * 0.24}
          fill="none"
          stroke={COLORS.textPrimary}
          strokeWidth={4}
          strokeDasharray="10 8"
          opacity={clampedGrid * 0.7}
        />

        {/* Garis lintang sekunder */}
        <ellipse
          cx={cx}
          cy={cy + r * 0.5}
          rx={r * Math.cos(Math.PI / 6)}
          ry={r * Math.cos(Math.PI / 6) * 0.22}
          fill="none"
          stroke={COLORS.lineSubtle}
          strokeWidth={3}
          opacity={clampedGrid * 0.85}
        />

        {/* Lingkaran lintang utama yang disorot */}
        <ellipse
          cx={cx}
          cy={cy + latYOffset}
          rx={latRx}
          ry={latRy}
          fill="none"
          stroke={COLORS.accent}
          strokeWidth={5}
          opacity={clampedGrid}
        />

        {/* Busur meridian vertikal tipis */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 0.36}
          ry={r}
          fill="none"
          stroke={COLORS.lineSubtle}
          strokeWidth={3}
          opacity={clampedGrid * 0.8}
        />

        {/* Lingkaran utama bola */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={COLORS.textPrimary}
          strokeWidth={6}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clampedDraw)}
          strokeLinecap="round"
        />

        {/* Garis jari-jari menuju ekuator dan titik lintang */}
        {showLatitudeArc && clampedGrid > 0.05 && (
          <g opacity={clampedGrid}>
            <line
              x1={cx}
              y1={cy}
              x2={cx + r}
              y2={cy}
              stroke={COLORS.textSecondary}
              strokeWidth={4}
            />
            <line
              x1={cx}
              y1={cy}
              x2={observerX}
              y2={observerY}
              stroke={COLORS.accent}
              strokeWidth={5}
            />
            <AngleArc
              cx={cx}
              cy={cy}
              radius={84}
              startAngleDeg={0}
              endAngleDeg={latitudeDeg}
              progress={clampedGrid}
              color={COLORS.accent}
              label="θ"
              labelOffset={44}
            />
            <circle cx={cx} cy={cy} r={8} fill={COLORS.textPrimary} />
            <circle
              cx={observerX}
              cy={observerY}
              r={12}
              fill={COLORS.accent}
              stroke={COLORS.background}
              strokeWidth={4}
            />
          </g>
        )}
      </g>

      {/* Label lintang tetap horizontal & >= 36px */}
      {latitudeLabel && (
        <text
          x={cx}
          y={cy + r + 112}
          fill={COLORS.textSecondary}
          fontFamily={FONTS.sans}
          fontSize={FONT_SIZES.label}
          fontWeight={FONT_WEIGHTS.medium}
          textAnchor="middle"
          opacity={clampedGrid}
        >
          {latitudeLabel}
        </text>
      )}
    </svg>
  );
};

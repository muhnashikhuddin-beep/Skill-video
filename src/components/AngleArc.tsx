import React from "react";
import { COLORS, FONTS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";

export interface AngleArcProps {
  /** Titik pusat busur sudut (x) */
  cx: number;
  /** Titik pusat busur sudut (y) */
  cy: number;
  /** Jari-jari busur sudut dalam satuan viewBox */
  radius: number;
  /** Sudut awal dalam derajat (0 = kanan, berlawanan jarum jam positif) */
  startAngleDeg: number;
  /** Sudut akhir dalam derajat (0 = kanan, berlawanan jarum jam positif) */
  endAngleDeg: number;
  /** Progres gambar 0..1 untuk animasi frame demi frame */
  progress?: number;
  /** Warna garis dan label busur */
  color?: string;
  /** Ketebalan garis busur */
  strokeWidth?: number;
  /** Label sudut opsional (ukuran teks selalu >= 36px) */
  label?: string;
  /** Jarak tambahan label dari jari-jari busur */
  labelOffset?: number;
}

const degToRad = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Komponen SVG murni untuk menggambar busur sudut presisi.
 */
export const AngleArc: React.FC<AngleArcProps> = ({
  cx,
  cy,
  radius,
  startAngleDeg,
  endAngleDeg,
  progress = 1,
  color = COLORS.accent,
  strokeWidth = 5,
  label,
  labelOffset = 48,
}) => {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const currentEndDeg =
    startAngleDeg + (endAngleDeg - startAngleDeg) * clampedProgress;

  const startRad = degToRad(startAngleDeg);
  const endRad = degToRad(currentEndDeg);

  // Koordinat SVG: sumbu Y positif mengarah ke bawah
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy - radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy - radius * Math.sin(endRad);

  const delta = Math.abs(currentEndDeg - startAngleDeg);
  const largeArcFlag = delta > 180 ? 1 : 0;
  // Counter-clockwise di koordinat matematika = sweepFlag 0 di SVG
  const sweepFlag = currentEndDeg >= startAngleDeg ? 0 : 1;

  const midRad = degToRad((startAngleDeg + currentEndDeg) / 2);
  const labelX = cx + (radius + labelOffset) * Math.cos(midRad);
  const labelY = cy - (radius + labelOffset) * Math.sin(midRad);

  const arcPath = `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;

  // Garis arsir tipis area sudut
  const fillPath = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2} Z`;

  if (clampedProgress <= 0.01) {
    return null;
  }

  return (
    <g>
      <path d={fillPath} fill={COLORS.accentSoft} opacity={0.55 * clampedProgress} />
      <path
        d={arcPath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {label && (
        <text
          x={labelX}
          y={labelY}
          fill={color}
          fontFamily={FONTS.mono}
          fontSize={FONT_SIZES.bodyCompact}
          fontWeight={FONT_WEIGHTS.semibold}
          textAnchor="middle"
          dominantBaseline="central"
          opacity={Math.min(1, clampedProgress * 1.4)}
        >
          {label}
        </text>
      )}
    </g>
  );
};

import React from "react";
import { COLORS } from "../config/theme";

export interface ArrowIndicatorProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Progres animasi panjang panah 0..1 */
  progress?: number;
  color?: string;
  strokeWidth?: number;
  /** Panjang kepala panah */
  headLength?: number;
  /** Lebar setengah kepala panah */
  headWidth?: number;
  /** Tampilkan garis putus-putus */
  dashed?: boolean;
}

/**
 * Komponen SVG murni untuk menggambar panah arah berparameter.
 */
export const ArrowIndicator: React.FC<ArrowIndicatorProps> = ({
  x1,
  y1,
  x2,
  y2,
  progress = 1,
  color = COLORS.accent,
  strokeWidth = 5,
  headLength = 22,
  headWidth = 11,
  dashed = false,
}) => {
  const t = Math.max(0, Math.min(1, progress));
  if (t <= 0.01) {
    return null;
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 1) {
    return null;
  }

  const ux = dx / length;
  const uy = dy / length;

  const endX = x1 + dx * t;
  const endY = y1 + dy * t;

  // Batasi kepala panah agar tidak lebih panjang dari garis
  const effectiveHeadLen = Math.min(headLength, length * t * 0.6);
  const lineEndX = endX - ux * effectiveHeadLen * 0.7;
  const lineEndY = endY - uy * effectiveHeadLen * 0.7;

  const baseX = endX - ux * effectiveHeadLen;
  const baseY = endY - uy * effectiveHeadLen;

  // Vektor tegak lurus
  const px = -uy;
  const py = ux;

  const leftX = baseX + px * headWidth;
  const leftY = baseY + py * headWidth;
  const rightX = baseX - px * headWidth;
  const rightY = baseY - py * headWidth;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={lineEndX}
        y2={lineEndY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? "14 10" : undefined}
      />
      <polygon
        points={`${endX},${endY} ${leftX},${leftY} ${rightX},${rightY}`}
        fill={color}
        opacity={Math.min(1, t * 2)}
      />
    </g>
  );
};

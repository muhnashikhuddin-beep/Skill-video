import React from "react";
import { COLORS } from "../config/theme";

export interface SunRayIndicatorProps {
  /** Titik pusat matahari (x) */
  cx: number;
  /** Titik pusat matahari (y) */
  cy: number;
  /** Radius inti matahari */
  radius?: number;
  /** Jumlah sinar di sekeliling matahari */
  rayCount?: number;
  /** Panjang sinar di luar radius inti */
  rayLength?: number;
  /** Progres munculnya sinar 0..1 */
  progress?: number;
  /** Rotasi lambat seluruh berkas sinar dalam derajat */
  rotationDeg?: number;
}

/**
 * Indikator matahari & berkas cahaya murni SVG dengan warna khusus #D97706.
 * Dapat digunakan langsung di dalam elemen <svg> lain.
 */
export const SunRayIndicator: React.FC<SunRayIndicatorProps> = ({
  cx,
  cy,
  radius = 36,
  rayCount = 8,
  rayLength = 26,
  progress = 1,
  rotationDeg = 0,
}) => {
  const t = Math.max(0, Math.min(1, progress));
  if (t <= 0.01) {
    return null;
  }

  const gap = 12;
  const rays = Array.from({ length: rayCount }, (_, index) => {
    const angleRad = ((index * 360) / rayCount) * (Math.PI / 180);
    const innerR = radius + gap;
    const outerR = innerR + rayLength * t;
    return {
      key: index,
      x1: cx + innerR * Math.cos(angleRad),
      y1: cy + innerR * Math.sin(angleRad),
      x2: cx + outerR * Math.cos(angleRad),
      y2: cy + outerR * Math.sin(angleRad),
    };
  });

  return (
    <g transform={`rotate(${rotationDeg} ${cx} ${cy})`}>
      {/* Halo cahaya lembut */}
      <circle
        cx={cx}
        cy={cy}
        r={radius + 18 * t}
        fill={COLORS.sunSoft}
        opacity={0.75 * t}
      />

      {/* Berkas sinar matahari */}
      {rays.map((ray) => (
        <line
          key={ray.key}
          x1={ray.x1}
          y1={ray.y1}
          x2={ray.x2}
          y2={ray.y2}
          stroke={COLORS.sun}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}

      {/* Cakram inti matahari */}
      <circle
        cx={cx}
        cy={cy}
        r={radius * Math.max(0.2, t)}
        fill={COLORS.sun}
      />
    </g>
  );
};

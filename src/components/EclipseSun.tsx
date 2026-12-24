import React, { useId } from "react";
import { COLORS } from "../config/theme";

export interface EclipseSunProps {
  /** Ukuran lebar/tinggi SVG */
  size?: number;
  /** Tingkat penutupan matahari oleh bayangan bulan: 0 = bersinar penuh, 1 = gerhana total */
  coverage: number;
  /** Progres kemunculan garis cahaya matahari (0..1) */
  raysProgress?: number;
  /** Jumlah garis sinar tipis di sekeliling matahari */
  rayCount?: number;
  /** Rotasi lambat berkas sinar dalam derajat */
  rayRotationDeg?: number;
  /** Warna latar agar bayangan bulan tampak bersih menyatu atau kontras */
  shadowColor?: string;
}

/**
 * Ilustrasi SVG murni gerhana matahari:
 * cakram matahari (#D97706) dengan bayangan bulan yang dapat dianimasikan
 * menutup (Adegan 1) maupun membuka kembali bersinar penuh (Adegan 6).
 */
export const EclipseSun: React.FC<EclipseSunProps> = ({
  size = 520,
  coverage,
  raysProgress = 1,
  rayCount = 12,
  rayRotationDeg = 0,
  shadowColor = COLORS.moonShadow,
}) => {
  const clipId = useId();
  const vb = 520;
  const cx = vb / 2;
  const cy = vb / 2;
  const sunRadius = 132;

  const clampedCoverage = Math.max(0, Math.min(1, coverage));
  const clampedRays = Math.max(0, Math.min(1, raysProgress));

  // Saat coverage = 0, bulan berada jauh di kanan atas; saat coverage = 1, tepat menutupi pusat matahari
  const maxOffset = sunRadius * 2.15;
  const offset = maxOffset * (1 - clampedCoverage);
  const moonX = cx + offset * 0.86;
  const moonY = cy - offset * 0.5;
  const moonRadius = sunRadius + 3;

  // Sinar meredup lembut ketika gerhana memuncak
  const rayOpacity = clampedRays * (1 - clampedCoverage * 0.55);

  const rays = Array.from({ length: rayCount }, (_, index) => {
    const angleRad = ((index * 360) / rayCount) * (Math.PI / 180);
    const isMajor = index % 2 === 0;
    const innerR = sunRadius + 28;
    const outerR = innerR + (isMajor ? 68 : 42) * clampedRays;
    return {
      key: index,
      strokeWidth: isMajor ? 7 : 5,
      x1: cx + innerR * Math.cos(angleRad),
      y1: cy + innerR * Math.sin(angleRad),
      x2: cx + outerR * Math.cos(angleRad),
      y2: cy + outerR * Math.sin(angleRad),
    };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      style={{ overflow: "visible", display: "block" }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={sunRadius + 6} />
        </clipPath>
      </defs>

      {/* Halo lembut cahaya matahari */}
      <circle
        cx={cx}
        cy={cy}
        r={sunRadius + 38}
        fill={COLORS.sunSoft}
        opacity={0.75 * (1 - clampedCoverage * 0.45)}
      />

      {/* Lingkaran orbit tipis minimalis */}
      <circle
        cx={cx}
        cy={cy}
        r={sunRadius + 78}
        fill="none"
        stroke={COLORS.lineSubtle}
        strokeWidth={3}
        strokeDasharray="10 12"
        opacity={0.7}
      />

      {/* Berkas garis cahaya tipis */}
      <g transform={`rotate(${rayRotationDeg} ${cx} ${cy})`} opacity={rayOpacity}>
        {rays.map((ray) => (
          <line
            key={ray.key}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke={COLORS.sun}
            strokeWidth={ray.strokeWidth}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Cakram inti matahari */}
      <circle cx={cx} cy={cy} r={sunRadius} fill={COLORS.sun} />

      {/* Cincin korona halus saat hampir tertutup */}
      {clampedCoverage > 0.35 && (
        <circle
          cx={cx}
          cy={cy}
          r={sunRadius + 3}
          fill="none"
          stroke={COLORS.sunSoft}
          strokeWidth={6}
          opacity={Math.min(1, (clampedCoverage - 0.35) * 1.6)}
        />
      )}

      {/* Bayangan bulan bergerak di dalam clip matahari */}
      {clampedCoverage > 0.01 && (
        <g clipPath={`url(#${clipId})`}>
          <circle cx={moonX} cy={moonY} r={moonRadius} fill={shadowColor} />
        </g>
      )}
    </svg>
  );
};

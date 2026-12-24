import React from "react";
import { COLORS } from "../config/theme";

export interface DurationBarProps {
  /** Persentase target panjang bar (0..1) */
  ratio: number;
  /** Progres animasi pengisian bar (0..1) */
  progress?: number;
  /** Warna indikator */
  color?: string;
}

/**
 * Bar indikator durasi visual (Pendek, Sedang, Panjang) untuk Adegan 4.
 */
export const DurationBar: React.FC<DurationBarProps> = ({
  ratio,
  progress = 1,
  color = COLORS.accent,
}) => {
  const clamped = Math.max(0, Math.min(1, ratio)) * Math.max(0, Math.min(1, progress));

  return (
    <div
      style={{
        width: "100%",
        height: 20,
        backgroundColor: COLORS.surfaceSubtle,
        borderRadius: 999,
        overflow: "hidden",
        border: `1.5px solid ${COLORS.borderLight}`,
      }}
    >
      <div
        style={{
          width: `${clamped * 100}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: 999,
        }}
      />
    </div>
  );
};

import React from "react";
import { COLORS } from "../config/theme";

export interface SoundWaveIconProps {
  size?: number;
  color?: string;
  /** Progres lembut gelombang suara 0..1 */
  phase?: number;
}

/**
 * Ikon gelombang suara kecil penanda bacaan pelan (sirr).
 */
export const SoundWaveIcon: React.FC<SoundWaveIconProps> = ({
  size = 56,
  color = COLORS.accent,
  phase = 0,
}) => {
  const pulse = (offset: number) => 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(phase + offset));

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: "block" }}>
      {/* Ikon speaker minimalis */}
      <path
        d="M 10 24 L 20 24 L 32 14 L 32 50 L 20 40 L 10 40 Z"
        fill={color}
      />
      {/* 2 gelombang kecil lembut (bacaan sirr / pelan) */}
      <path
        d="M 41 24 Q 46 32 41 40"
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        opacity={pulse(0)}
      />
      <path
        d="M 49 19 Q 56 32 49 45"
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        opacity={0.45 * pulse(1.1)}
      />
    </svg>
  );
};

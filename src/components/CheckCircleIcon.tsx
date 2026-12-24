import React from "react";
import { COLORS } from "../config/theme";

export interface CheckCircleIconProps {
  size?: number;
  progress?: number;
  color?: string;
  bgColor?: string;
}

/**
 * Ikon ceklis lingkaran biru minimalis dengan animasi stroke.
 */
export const CheckCircleIcon: React.FC<CheckCircleIconProps> = ({
  size = 64,
  progress = 1,
  color = COLORS.accent,
  bgColor = COLORS.accentSoft,
}) => {
  const t = Math.max(0, Math.min(1, progress));
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: "block", flexShrink: 0 }}>
      <circle
        cx={32}
        cy={32}
        r={28}
        fill={bgColor}
        stroke={color}
        strokeWidth={4}
        opacity={Math.min(1, t * 1.4)}
      />
      <path
        d="M 20 33 L 28 41 L 45 23"
        fill="none"
        stroke={color}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={44}
        strokeDashoffset={44 * (1 - t)}
      />
    </svg>
  );
};

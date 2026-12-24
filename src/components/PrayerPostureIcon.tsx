import React from "react";
import { COLORS } from "../config/theme";

export type PrayerPosture = "berdiri" | "rukuk" | "itidal" | "sujud";

export interface PrayerPostureIconProps {
  posture: PrayerPosture;
  size?: number;
  color?: string;
}

/**
 * Ikon siluet / stickman gerakan shalat sederhana berbasis SVG murni.
 * Digunakan pada diagram alur vertikal 1 rakaat Shalat Gerhana (Adegan 3).
 */
export const PrayerPostureIcon: React.FC<PrayerPostureIconProps> = ({
  posture,
  size = 84,
  color = COLORS.textPrimary,
}) => {
  const strokeProps = {
    stroke: color,
    strokeWidth: 6.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };

  return (
    <svg width={size} height={size} viewBox="0 0 88 88" style={{ display: "block" }}>
      {/* Garis lantai tipis */}
      <line
        x1={12}
        y1={76}
        x2={76}
        y2={76}
        stroke={COLORS.lineSubtle}
        strokeWidth={3.5}
        strokeLinecap="round"
      />

      {posture === "berdiri" && (
        <g>
          {/* Kepala */}
          <circle cx={44} cy={18} r={8} fill={color} />
          {/* Tubuh tegak */}
          <line x1={44} y1={28} x2={44} y2={52} {...strokeProps} />
          {/* Tangan bersedekap di dada */}
          <path d="M 44 35 L 34 40 L 42 44" {...strokeProps} />
          {/* Kaki berdiri */}
          <line x1={44} y1={52} x2={41} y2={74} {...strokeProps} />
          <line x1={44} y1={52} x2={48} y2={74} {...strokeProps} />
        </g>
      )}

      {posture === "itidal" && (
        <g>
          {/* Kepala */}
          <circle cx={44} cy={18} r={8} fill={color} />
          {/* Tubuh tegak */}
          <line x1={44} y1={28} x2={44} y2={52} {...strokeProps} />
          {/* Lengan sedikit terbuka terangkat (simbol bangkit i'tidal) */}
          <path d="M 44 34 L 30 28" {...strokeProps} />
          <path d="M 44 34 L 58 28" {...strokeProps} />
          {/* Kaki berdiri */}
          <line x1={44} y1={52} x2={41} y2={74} {...strokeProps} />
          <line x1={44} y1={52} x2={48} y2={74} {...strokeProps} />
        </g>
      )}

      {posture === "rukuk" && (
        <g>
          {/* Kepala membungkuk sejajar punggung */}
          <circle cx={24} cy={38} r={8} fill={color} />
          {/* Punggung rata */}
          <line x1={33} y1={38} x2={58} y2={38} {...strokeProps} />
          {/* Tangan bertumpu di lutut */}
          <line x1={44} y1={38} x2={56} y2={57} {...strokeProps} />
          {/* Kaki tegak */}
          <line x1={58} y1={38} x2={58} y2={74} {...strokeProps} />
        </g>
      )}

      {posture === "sujud" && (
        <g>
          {/* Kepala menunduk menyentuh lantai */}
          <circle cx={23} cy={66} r={7.5} fill={color} />
          {/* Punggung melengkung turun dari pinggul ke bahu */}
          <path d="M 31 64 Q 42 48 56 50" {...strokeProps} />
          {/* Lengan di lantai */}
          <line x1={36} y1={60} x2={28} y2={73} {...strokeProps} />
          {/* Paha & betis tertekuk */}
          <path d="M 56 50 L 62 72 L 73 73" {...strokeProps} />
        </g>
      )}
    </svg>
  );
};

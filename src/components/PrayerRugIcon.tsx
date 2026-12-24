import React from "react";
import { COLORS, FONTS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";

export interface PrayerRugIconProps {
  /** Lebar ikon SVG */
  size?: number;
  /** Progres muncul ikon 0..1 */
  progress?: number;
  /** Tampilkan lencana tanda tanya `?` di sudut */
  showQuestionMark?: boolean;
  /** Progres muncul tanda tanya 0..1 */
  questionProgress?: number;
}

/**
 * Ikon sajadah minimalis murni SVG dengan aksen biru (#2563EB)
 * dan tanda tanya `?` opsional untuk Adegan 1 (Hook).
 */
export const PrayerRugIcon: React.FC<PrayerRugIconProps> = ({
  size = 240,
  progress = 1,
  showQuestionMark = true,
  questionProgress = 1,
}) => {
  const t = Math.max(0, Math.min(1, progress));
  const qt = Math.max(0, Math.min(1, questionProgress));

  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="0 0 240 264"
      style={{ overflow: "visible", display: "block" }}
      opacity={t}
    >
      {/* Rumbai bawah */}
      {[56, 80, 104, 128, 152, 176].map((x) => (
        <line
          key={`bot-${x}`}
          x1={x}
          y1={232}
          x2={x}
          y2={252}
          stroke={COLORS.textSecondary}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}

      {/* Rumbai atas */}
      {[56, 80, 104, 128, 152, 176].map((x) => (
        <line
          key={`top-${x}`}
          x1={x}
          y1={16}
          x2={x}
          y2={36}
          stroke={COLORS.textSecondary}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}

      {/* Badan sajadah */}
      <rect
        x={40}
        y={36}
        width={152}
        height={196}
        rx={16}
        fill={COLORS.surface}
        stroke={COLORS.textPrimary}
        strokeWidth={6}
      />

      {/* Bingkai dalam */}
      <rect
        x={56}
        y={52}
        width={120}
        height={164}
        rx={10}
        fill={COLORS.accentSoft}
        stroke={COLORS.accent}
        strokeWidth={4}
      />

      {/* Lengkungan mihrab minimalis */}
      <path
        d="M 80 198 L 80 124 Q 80 90 116 74 Q 152 90 152 124 L 152 198"
        fill={COLORS.surface}
        stroke={COLORS.accent}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Garis aksen kecil di dalam mihrab */}
      <circle cx={116} cy={118} r={8} fill={COLORS.sun} />
      <line
        x1={96}
        y1={198}
        x2={136}
        y2={198}
        stroke={COLORS.accent}
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* Lencana tanda tanya `?` */}
      {showQuestionMark && qt > 0.01 && (
        <g
          transform={`translate(194, 46) scale(${0.7 + 0.3 * qt})`}
          opacity={qt}
        >
          <circle
            cx={0}
            cy={0}
            r={34}
            fill={COLORS.accent}
            stroke={COLORS.background}
            strokeWidth={6}
          />
          <text
            x={0}
            y={2}
            fill={COLORS.surface}
            fontFamily={FONTS.sans}
            fontSize={FONT_SIZES.bodyLarge}
            fontWeight={FONT_WEIGHTS.bold}
            textAnchor="middle"
            dominantBaseline="central"
          >
            ?
          </text>
        </g>
      )}
    </svg>
  );
};

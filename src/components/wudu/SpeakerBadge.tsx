import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, FONT_WEIGHTS } from "../../config/theme";
import { WUDU_COLORS, WuduSpeaker } from "../../config/wuduIdzar";

export interface SpeakerBadgeProps {
  speaker: WuduSpeaker;
  label: string;
  roleLabel: string;
  active: boolean;
}

const BAR_OFFSETS = [0, 0.9, 1.8, 2.7, 3.6];

/**
 * Badge pembicara minimalis (Zainab / Fatimah) dengan animasi waveform SVG sederhana.
 * Aktif: menyala dengan warna aksen + garis waveform bergerak.
 * Diam: meredup (opacity: 0.45) + waveform tenang.
 */
export const SpeakerBadge: React.FC<SpeakerBadgeProps> = ({
  speaker,
  label,
  roleLabel,
  active,
}) => {
  const frame = useCurrentFrame();
  const isZainab = speaker === "zainab";
  const accent = isZainab ? WUDU_COLORS.zainab : WUDU_COLORS.fatimah;
  const softBg = isZainab ? WUDU_COLORS.zainabSoft : WUDU_COLORS.fatimahSoft;
  const borderCol = isZainab
    ? WUDU_COLORS.zainabBorder
    : WUDU_COLORS.fatimahBorder;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "20px 28px",
        borderRadius: 24,
        backgroundColor: active ? softBg : COLORS.surface,
        border: `3px solid ${active ? borderCol : COLORS.borderLight}`,
        opacity: active ? 1 : 0.45,
        boxShadow: active
          ? `0 10px 28px -12px ${accent}55`
          : "0 2px 8px rgba(15,23,42,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {/* Dot indikator pembicara */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            backgroundColor: active ? accent : COLORS.lineSubtle,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 30,
            fontWeight: FONT_WEIGHTS.bold,
            flexShrink: 0,
          }}
        >
          {label.charAt(0)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span
            style={{
              fontSize: 36,
              fontWeight: FONT_WEIGHTS.bold,
              color: active ? COLORS.textPrimary : COLORS.textSecondary,
              lineHeight: 1.15,
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: 24,
              fontWeight: FONT_WEIGHTS.medium,
              color: active ? accent : COLORS.textSecondary,
              lineHeight: 1.2,
            }}
          >
            {roleLabel}
          </span>
        </div>
      </div>

      {/* Waveform SVG sederhana */}
      <svg
        width={68}
        height={44}
        viewBox="0 0 68 44"
        style={{ flexShrink: 0, display: "block" }}
        aria-hidden="true"
      >
        {BAR_OFFSETS.map((offset, idx) => {
          const wave = 0.5 + 0.5 * Math.sin(frame * 0.28 + offset);
          const barHeight = active ? 10 + wave * 28 : 8;
          const y = (44 - barHeight) / 2;
          const x = 6 + idx * 12;
          return (
            <rect
              key={idx}
              x={x}
              y={y}
              width={6}
              height={barHeight}
              rx={3}
              fill={active ? accent : COLORS.lineSubtle}
            />
          );
        })}
      </svg>
    </div>
  );
};

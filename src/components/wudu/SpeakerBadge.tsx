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
        gap: 14,
        padding: "14px 22px",
        borderRadius: 22,
        backgroundColor: active ? softBg : COLORS.surface,
        border: `3px solid ${active ? borderCol : COLORS.borderLight}`,
        opacity: active ? 1 : 0.45,
        boxShadow: active
          ? `0 10px 26px -12px ${accent}55`
          : "0 2px 8px rgba(15,23,42,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Dot indikator pembicara */}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: active ? accent : COLORS.lineSubtle,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            fontWeight: FONT_WEIGHTS.bold,
            flexShrink: 0,
          }}
        >
          {label.charAt(0)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <span
            style={{
              fontSize: 32,
              fontWeight: FONT_WEIGHTS.bold,
              color: active ? COLORS.textPrimary : COLORS.textSecondary,
              lineHeight: 1.15,
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: 22,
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
        width={64}
        height={40}
        viewBox="0 0 64 40"
        style={{ flexShrink: 0, display: "block" }}
        aria-hidden="true"
      >
        {BAR_OFFSETS.map((offset, idx) => {
          const wave = 0.5 + 0.5 * Math.sin(frame * 0.28 + offset);
          const barHeight = active ? 8 + wave * 26 : 6;
          const y = (40 - barHeight) / 2;
          const x = 5 + idx * 12;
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

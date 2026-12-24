import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { ARABIC_TEXT_STYLE, COLORS, FONT_WEIGHTS } from "../../config/theme";
import { SubtitleSegment, WUDU_COLORS } from "../../config/wuduIdzar";

const ARABIC_TERM = "الْعِذَارُ";

export interface DynamicSubtitleProps {
  segment: SubtitleSegment;
}

const renderSubtitleText = (
  text: string,
  accentColor: string,
): React.ReactNode => {
  const parts = text.split(ARABIC_TERM);
  if (parts.length === 1) {
    return text;
  }

  return parts.map((part, idx) => (
    <React.Fragment key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <span
          style={{
            ...ARABIC_TEXT_STYLE,
            display: "inline-block",
            fontSize: 44,
            fontWeight: FONT_WEIGHTS.bold,
            color: accentColor,
            paddingLeft: 8,
            paddingRight: 8,
            unicodeBidi: "isolate",
          }}
        >
          {ARABIC_TERM}
        </span>
      )}
    </React.Fragment>
  ));
};

/**
 * Subtitle dinamis ringkas (maksimal 2 baris) di area aman bawah
 * (di atas batas UI Reels/TikTok `SAFE_ZONE.bottom = 200px`).
 * Dilengkapi indikator warna tipis, label nama pembicara aktif,
 * fade-in halus, dan tipografi Arab Amiri untuk lafadz الْعِذَارُ.
 */
export const DynamicSubtitle: React.FC<DynamicSubtitleProps> = ({
  segment,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - segment.fromFrame);
  const segDuration = Math.max(1, segment.toFrame - segment.fromFrame);

  const isZainab = segment.speaker === "zainab";
  const accent = isZainab ? WUDU_COLORS.zainab : WUDU_COLORS.fatimah;
  const softBg = isZainab ? WUDU_COLORS.zainabSoft : WUDU_COLORS.fatimahSoft;
  const speakerLabel = isZainab ? "Zainab" : "Fatimah";

  const fadeIn = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    localFrame,
    [Math.max(0, segDuration - 6), segDuration],
    [1, 0.85],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const translateY = interpolate(localFrame, [0, 8], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        minHeight: 168,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          borderRadius: 24,
          border: `2px solid ${COLORS.borderLight}`,
          borderLeft: `8px solid ${accent}`,
          padding: "18px 28px 22px",
          boxSizing: "border-box",
          boxShadow: "0 14px 32px -18px rgba(15, 23, 42, 0.2)",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 10,
          opacity: fadeIn * fadeOut,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {/* Indikator warna tipis + label nama pembicara aktif */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: accent,
              display: "inline-block",
            }}
          />
          <span
            style={{
              padding: "3px 14px",
              borderRadius: 999,
              backgroundColor: softBg,
              fontSize: 22,
              fontWeight: FONT_WEIGHTS.bold,
              color: accent,
              lineHeight: 1.2,
            }}
          >
            {speakerLabel}
          </span>
        </div>

        {/* Teks subtitle maksimal 2 baris */}
        <p
          style={{
            margin: 0,
            width: "100%",
            fontSize: 38,
            fontWeight: FONT_WEIGHTS.semibold,
            lineHeight: 1.38,
            color: COLORS.textPrimary,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {renderSubtitleText(segment.text, accent)}
        </p>
      </div>
    </div>
  );
};

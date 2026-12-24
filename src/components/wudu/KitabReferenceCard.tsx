import React from "react";
import { ARABIC_TEXT_STYLE, COLORS, FONT_WEIGHTS } from "../../config/theme";
import { KitabRef, WUDU_COLORS } from "../../config/wuduIdzar";

export interface KitabReferenceCardProps {
  item: KitabRef;
  emphasized?: boolean;
  /** Mode ringkas saat 2 kartu tampil bersamaan agar muat nyaman di layar HP */
  compact?: boolean;
}

/**
 * Kartu ibarat kitab asli mengikuti aturan tipografi Arab SKILL.md:
 * Font Amiri, direction: rtl, lineHeight: 1.9, letterSpacing: 0.
 * Ukuran font diperbesar agar jelas dibaca di layar HP.
 */
export const KitabReferenceCard: React.FC<KitabReferenceCardProps> = ({
  item,
  emphasized = false,
  compact = false,
}) => {
  const accent =
    item.key === "nihayah" ? WUDU_COLORS.water : WUDU_COLORS.zainab;
  const softBorder =
    item.key === "nihayah" ? "#7DD3FC" : WUDU_COLORS.zainabBorder;

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: emphasized ? "#FFFFFF" : "rgba(255, 255, 255, 0.94)",
        border: `2.5px solid ${emphasized ? softBorder : COLORS.borderLight}`,
        borderLeft: `8px solid ${accent}`,
        borderRadius: 22,
        padding: compact ? "10px 20px 12px" : "16px 24px 18px",
        boxSizing: "border-box",
        boxShadow: emphasized
          ? "0 12px 28px -14px rgba(15, 118, 110, 0.25)"
          : "0 4px 14px rgba(15, 23, 42, 0.05)",
        display: "flex",
        flexDirection: "column",
        gap: compact ? 4 : 8,
      }}
    >
      {/* Baris judul kitab & juz/halaman (Amiri, RTL, lineHeight: 1.9, letterSpacing: 0) */}
      <div
        style={{
          ...ARABIC_TEXT_STYLE,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          fontSize: compact ? 27 : 31,
          fontWeight: FONT_WEIGHTS.bold,
          color: COLORS.textPrimary,
        }}
      >
        <span>
          {item.titleAr}{" "}
          <span
            style={{
              fontSize: compact ? 23 : 26,
              fontWeight: FONT_WEIGHTS.regular,
              color: accent,
              whiteSpace: "nowrap",
            }}
          >
            ({item.volumePageAr})
          </span>
        </span>
      </div>

      {/* Teks ibarat Arab asli berharakat */}
      <div
        style={{
          ...ARABIC_TEXT_STYLE,
          fontSize: compact ? 29 : 34,
          fontWeight: FONT_WEIGHTS.regular,
          color: COLORS.textPrimary,
          textAlign: "right",
        }}
      >
        {item.arabicQuote}
      </div>

      {/* Terjemahan singkat miring */}
      <div
        style={{
          fontSize: compact ? 21 : 24,
          fontStyle: "italic",
          lineHeight: 1.32,
          color: COLORS.textSecondary,
        }}
      >
        {item.translation}
      </div>
    </div>
  );
};

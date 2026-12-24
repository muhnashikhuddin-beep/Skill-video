import React from "react";
import { ARABIC_TEXT_STYLE, COLORS, FONT_WEIGHTS } from "../../config/theme";
import { KitabRef, WUDU_COLORS } from "../../config/wuduIdzar";

export interface KitabReferenceCardProps {
  item: KitabRef;
  emphasized?: boolean;
}

/**
 * Kartu rujukan kitab ringkas mengikuti aturan tipografi Arab SKILL.md:
 * Font Amiri, direction: rtl, lineHeight: 1.9, letterSpacing: 0.
 */
export const KitabReferenceCard: React.FC<KitabReferenceCardProps> = ({
  item,
  emphasized = false,
}) => {
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: emphasized ? "#FFFFFF" : COLORS.surface,
        border: `2.5px solid ${
          emphasized ? WUDU_COLORS.zainabBorder : COLORS.borderLight
        }`,
        borderLeft: `8px solid ${
          item.key === "nihayah" ? WUDU_COLORS.water : WUDU_COLORS.zainab
        }`,
        borderRadius: 22,
        padding: "16px 22px",
        boxSizing: "border-box",
        boxShadow: emphasized
          ? "0 10px 24px -14px rgba(15, 118, 110, 0.25)"
          : "0 4px 12px rgba(15, 23, 42, 0.04)",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {/* Judul kitab & juz/halaman (Amiri, RTL, lineHeight: 1.9, letterSpacing: 0) */}
      <div
        style={{
          ...ARABIC_TEXT_STYLE,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          fontSize: 30,
          fontWeight: FONT_WEIGHTS.bold,
          color: COLORS.textPrimary,
        }}
      >
        <span>{item.titleAr}</span>
        <span
          style={{
            fontSize: 24,
            fontWeight: FONT_WEIGHTS.regular,
            color:
              item.key === "nihayah" ? WUDU_COLORS.water : WUDU_COLORS.zainab,
            whiteSpace: "nowrap",
          }}
        >
          ({item.volumePageAr})
        </span>
      </div>

      {/* Ringkasan ibarat */}
      <div
        style={{
          fontSize: 23,
          fontStyle: "italic",
          lineHeight: 1.38,
          color: COLORS.textSecondary,
        }}
      >
        {item.summary}
      </div>
    </div>
  );
};

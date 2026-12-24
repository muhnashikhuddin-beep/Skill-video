import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS, FONT_WEIGHTS } from "../../config/theme";
import { WUDU_COLORS } from "../../config/wuduIdzar";

export interface IdzarFaceDiagramProps {
  mode: "neutral" | "idzar" | "white-area" | "depth" | "summary";
}

/**
 * Diagram siluet wajah samping (SVG minimalis, netral, sopan)
 * dengan highlight warna lembut dan garis panah berlabel الْعِذَارُ.
 */
export const IdzarFaceDiagram: React.FC<IdzarFaceDiagramProps> = ({ mode }) => {
  const frame = useCurrentFrame();

  const showIdzar = mode !== "neutral";
  const showWhiteArea =
    mode === "white-area" || mode === "depth" || mode === "summary";
  const showDepth = mode === "depth" || mode === "summary";

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.14);
  const arrowFade = interpolate(showIdzar ? 1 : 0, [0, 1], [0, 1]);

  const statusBadgeText =
    mode === "neutral"
      ? "Area Samping Wajah & Telinga"
      : mode === "white-area"
        ? "'Idzar + Area Putih = Bagian Wajah"
        : mode === "idzar"
          ? "Bagaimana jika rambut 'idzar tebal?"
          : mode === "depth"
            ? "Wajib Basuh Luar & Dalam (Zhahir & Bathin)"
            : "Pastikan Air Merata ke 'Idzar & Kulitnya";

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: COLORS.surface,
        borderRadius: 32,
        border: `2px solid ${COLORS.borderLight}`,
        padding: "28px 32px 24px",
        boxSizing: "border-box",
        boxShadow: "0 12px 32px -18px rgba(15, 23, 42, 0.14)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
    >
      {/* Badge keterangan status diagram */}
      <div
        style={{
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: showDepth
            ? WUDU_COLORS.zainabSoft
            : showWhiteArea
              ? WUDU_COLORS.waterSoft
              : COLORS.surfaceSubtle,
          border: `2px solid ${
            showDepth
              ? WUDU_COLORS.zainabBorder
              : showWhiteArea
                ? "#7DD3FC"
                : COLORS.borderLight
          }`,
          fontSize: 28,
          fontWeight: FONT_WEIGHTS.semibold,
          color: showDepth
            ? WUDU_COLORS.zainab
            : showWhiteArea
              ? WUDU_COLORS.water
              : COLORS.textSecondary,
          textAlign: "center",
        }}
      >
        {statusBadgeText}
      </div>

      <svg
        width={840}
        height={510}
        viewBox="0 0 840 510"
        style={{ display: "block", width: "100%", height: "auto" }}
      >
        <defs>
          <marker
            id="idzar-arrow-teal"
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="5"
            orient="auto"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={WUDU_COLORS.zainab} />
          </marker>
          <marker
            id="idzar-arrow-blue"
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="5"
            orient="auto"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={WUDU_COLORS.water} />
          </marker>
        </defs>

        {/* Siluet kepala & wajah samping minimalis (menghadap kiri) */}
        <g transform="translate(270, 22)">
          {/* Latar hijab / penutup kepala netral */}
          <path
            d="M 155 24 C 258 24, 310 100, 305 205 C 302 292, 272 365, 228 415 L 222 465 L 86 465 L 92 385 C 46 374, 24 344, 26 306 C 14 294, 16 280, 26 270 C 18 258, 12 246, 20 236 C 12 222, 0 208, 4 196 C 7 186, 26 176, 30 158 C 32 94, 78 24, 155 24 Z"
            fill={WUDU_COLORS.hijabZainab}
            stroke={COLORS.textSecondary}
            strokeWidth={3}
            strokeLinejoin="round"
            opacity={0.75}
          />

          {/* Siluet kulit wajah samping */}
          <path
            d="M 118 72 C 74 72, 34 108, 30 160 C 26 178, 7 190, 4 202 C 2 214, 24 218, 26 228 C 28 238, 14 246, 22 256 C 30 264, 18 272, 26 282 C 32 290, 28 310, 44 334 C 66 364, 124 374, 174 342 C 216 314, 232 254, 226 178 C 220 112, 176 72, 118 72 Z"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />

          {/* Leher minimalis */}
          <path
            d="M 108 358 L 106 435 L 198 435 L 200 326"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
          />

          {/* Garis batas wajah depan-samping (halus) */}
          <path
            d="M 88 76 C 118 98, 134 148, 132 215 C 130 280, 120 330, 102 356"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={2.5}
            strokeDasharray="7 7"
            opacity={showIdzar ? 0.45 : 0.15}
          />

          {/* Alis & mata samping tertutup tenang */}
          <path
            d="M 48 164 Q 68 156 84 166"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <path
            d="M 52 188 Q 68 196 82 188"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.8}
            strokeLinecap="round"
          />

          {/* Area Putih (antara 'idzar dan daun telinga) */}
          {showWhiteArea && (
            <rect
              x={178}
              y={170}
              width={26}
              height={112}
              rx={12}
              fill={WUDU_COLORS.whiteAreaHighlight}
              opacity={0.32 + 0.16 * pulse}
              stroke={WUDU_COLORS.water}
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />
          )}

          {/* Daun Telinga */}
          <path
            d="M 206 168 C 234 164, 244 196, 236 232 C 230 258, 214 276, 200 272"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d="M 212 190 C 224 192, 226 218, 214 236"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.7}
          />

          {/* Rambut 'Idzar / Ati-Ati (sejajar daun telinga) */}
          <path
            d="M 148 172 C 154 206, 152 248, 146 286 L 174 282 C 178 244, 178 206, 172 170 Z"
            fill={WUDU_COLORS.hairDark}
            opacity={0.82}
          />

          {/* Highlight lembut di area 'idzar */}
          <rect
            x={140}
            y={164}
            width={40}
            height={128}
            rx={18}
            fill={WUDU_COLORS.idzarHighlight}
            opacity={showIdzar ? 0.34 + 0.18 * pulse : 0}
            stroke={WUDU_COLORS.zainab}
            strokeWidth={showIdzar ? 3.5 : 0}
          />

          {/* Indikator luar & dalam (zhahir & bathin) sampai kulit di baliknya */}
          {showDepth && (
            <g opacity={0.95}>
              {[192, 222, 252].map((cy, idx) => {
                const waveX = Math.sin(frame * 0.2 + idx * 1.1) * 4;
                return (
                  <circle
                    key={cy}
                    cx={160 + waveX}
                    cy={cy}
                    r={6}
                    fill="#FFFFFF"
                    stroke={WUDU_COLORS.water}
                    strokeWidth={2.5}
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* === PANAH & LABEL KIRI: الْعِذَارُ === */}
        <g opacity={showIdzar ? 1 : 0.28}>
          <rect
            x={28}
            y={164}
            width={254}
            height={118}
            rx={24}
            fill={showIdzar ? WUDU_COLORS.zainabSoft : COLORS.surfaceSubtle}
            stroke={
              showIdzar ? WUDU_COLORS.zainabBorder : COLORS.borderLight
            }
            strokeWidth={3}
          />
          <text
            x={155}
            y={222}
            textAnchor="middle"
            fontFamily={FONTS.arabic}
            fontSize={48}
            fontWeight={700}
            fill={WUDU_COLORS.zainab}
            style={{ direction: "rtl", letterSpacing: 0 }}
          >
            الْعِذَارُ
          </text>
          <text
            x={155}
            y={260}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={22}
            fontWeight={600}
            fill={COLORS.textPrimary}
          >
            Rambut sejajar telinga
          </text>
          <path
            d="M 282 224 L 402 246"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={4}
            markerEnd="url(#idzar-arrow-teal)"
            opacity={arrowFade || 0.4}
          />
        </g>

        {/* === PANAH & LABEL KANAN: Area Putih / Zhahir-Bathin === */}
        <g opacity={showWhiteArea ? 1 : 0.2}>
          <rect
            x={556}
            y={114}
            width={256}
            height={116}
            rx={24}
            fill={WUDU_COLORS.waterSoft}
            stroke="#7DD3FC"
            strokeWidth={3}
          />
          <text
            x={684}
            y={162}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={700}
            fill={WUDU_COLORS.water}
          >
            Area Putih
          </text>
          <text
            x={684}
            y={198}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={20}
            fontWeight={500}
            fill={COLORS.textPrimary}
          >
            Antara 'idzar &amp; telinga
          </text>
          <path
            d="M 556 178 L 478 212"
            fill="none"
            stroke={WUDU_COLORS.water}
            strokeWidth={4}
            markerEnd="url(#idzar-arrow-blue)"
          />
        </g>

        {/* === KARTU BAWAH KANAN: Wajib Luar & Dalam (Zhahir & Bathin) === */}
        <g opacity={showDepth ? 1 : 0}>
          <rect
            x={556}
            y={284}
            width={256}
            height={112}
            rx={24}
            fill={WUDU_COLORS.zainabSoft}
            stroke={WUDU_COLORS.zainabBorder}
            strokeWidth={3}
          />
          <text
            x={684}
            y={330}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={700}
            fill={WUDU_COLORS.zainab}
          >
            Luar &amp; Dalam
          </text>
          <text
            x={684}
            y={366}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={20}
            fontWeight={500}
            fill={COLORS.textPrimary}
          >
            Tembus ke kulit (walau lebat)
          </text>
          <path
            d="M 556 322 L 452 276"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={4}
            markerEnd="url(#idzar-arrow-teal)"
          />
        </g>
      </svg>
    </div>
  );
};

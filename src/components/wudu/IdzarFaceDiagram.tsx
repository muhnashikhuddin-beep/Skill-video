import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS, FONTS, FONT_WEIGHTS } from "../../config/theme";
import { WUDU_COLORS } from "../../config/wuduIdzar";

export interface IdzarFaceDiagramProps {
  mode: "neutral" | "idzar" | "white-area" | "depth" | "summary";
}

/**
 * Diagram siluet wajah samping (SVG minimalis, netral, sopan):
 * - Daun telinga jelas & mudah dikenali (helix, concha, lobus).
 * - Rambut الْعِذَارُ digambar dengan arsiran/helaian rambut halus natural
 *   tepat di depan telinga (bukan balok gelap kaku).
 * - Area putih tampak jelas di antara 'idzar dan daun telinga.
 * - Label الْعِذَارُ & "Rambut sejajar telinga" langsung terbaca jelas sejak awal.
 */
export const IdzarFaceDiagram: React.FC<IdzarFaceDiagramProps> = ({ mode }) => {
  const frame = useCurrentFrame();

  const showIdzar = mode !== "neutral";
  const showWhiteArea =
    mode === "white-area" || mode === "depth" || mode === "summary";
  const showDepth = mode === "depth" || mode === "summary";

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.14);

  const statusBadgeText =
    mode === "neutral"
      ? "Letak Rambut 'Idzar & Area Putih"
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
        borderRadius: 30,
        border: `2px solid ${COLORS.borderLight}`,
        padding: "18px 24px 14px",
        boxSizing: "border-box",
        boxShadow: "0 12px 30px -18px rgba(15, 23, 42, 0.14)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        flexShrink: 0,
      }}
    >
      {/* Badge keterangan status diagram */}
      <div
        style={{
          padding: "7px 22px",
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
          fontSize: 24,
          fontWeight: FONT_WEIGHTS.semibold,
          color: showDepth
            ? WUDU_COLORS.zainab
            : showWhiteArea
              ? WUDU_COLORS.water
              : COLORS.textPrimary,
          textAlign: "center",
        }}
      >
        {statusBadgeText}
      </div>

      <svg
        width={840}
        height={390}
        viewBox="0 0 840 390"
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
          <clipPath id="idzar-hair-zone">
            <path d="M 122 126 C 128 158, 128 202, 120 242 C 128 244, 144 242, 152 234 C 158 200, 158 160, 152 124 Z" />
          </clipPath>
        </defs>

        {/* === SILUET KEPALA & WAJAH SAMPING (menghadap kiri) === */}
        <g transform="translate(275, 10)">
          {/* Latar hijab / penutup kepala netral */}
          <path
            d="M 148 16 C 244 16, 292 84, 288 180 C 284 256, 256 320, 214 362 L 208 380 L 74 380 L 80 330 C 38 320, 18 292, 20 258 C 10 246, 12 234, 20 226 C 12 216, 8 204, 14 196 C 6 184, -4 170, 0 160 C 4 150, 22 142, 26 126 C 28 72, 72 16, 148 16 Z"
            fill={WUDU_COLORS.hijabZainab}
            stroke={COLORS.textSecondary}
            strokeWidth={2.8}
            strokeLinejoin="round"
            opacity={0.78}
          />

          {/* Siluet kulit wajah samping */}
          <path
            d="M 106 54 C 66 54, 30 88, 26 134 C 22 150, 4 160, 2 172 C 0 182, 20 186, 22 195 C 24 204, 12 210, 18 220 C 26 228, 16 234, 22 244 C 28 252, 24 270, 38 290 C 60 318, 118 326, 168 296 C 206 272, 224 222, 220 156 C 214 96, 168 54, 106 54 Z"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />

          {/* Leher minimalis */}
          <path
            d="M 96 310 L 94 374 L 182 374 L 184 282"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.8}
          />

          {/* Garis batas rambut / wajah depan-samping (halus) */}
          <path
            d="M 80 58 C 108 78, 124 122, 122 184 C 120 242, 110 286, 94 308"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={2.4}
            strokeDasharray="6 6"
            opacity={showIdzar ? 0.52 : 0.25}
          />

          {/* Alis & mata samping tertutup tenang */}
          <path
            d="M 42 134 Q 60 127 74 136"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d="M 46 154 Q 60 161 72 154"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.6}
            strokeLinecap="round"
          />

          {/* === AREA PUTIH (terlihat jelas di antara 'idzar dan daun telinga) === */}
          <rect
            x={156}
            y={132}
            width={34}
            height={108}
            rx={14}
            fill={showWhiteArea ? "#E0F2FE" : "#FFFDF9"}
            opacity={showWhiteArea ? 0.85 + 0.12 * pulse : 0.72}
            stroke={showWhiteArea ? WUDU_COLORS.water : COLORS.lineSubtle}
            strokeWidth={showWhiteArea ? 2.8 : 1.8}
            strokeDasharray="5 4"
          />

          {/* === DAUN TELINGA (jelas, anatomis minimalis, mudah dikenali) === */}
          <g>
            {/* Kontur luar daun telinga */}
            <path
              d="M 192 134 C 216 118, 244 136, 242 174 C 240 208, 224 238, 204 242 C 192 244, 186 232, 189 220 C 191 212, 198 206, 194 196 C 190 186, 186 172, 192 162 Z"
              fill={WUDU_COLORS.skin}
              stroke={WUDU_COLORS.skinStroke}
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
            {/* Bayangan lembut cekungan dalam (concha) */}
            <path
              d="M 200 148 C 216 138, 232 154, 228 180 C 225 198, 214 214, 204 216"
              fill={WUDU_COLORS.skinShadow}
              opacity={0.75}
            />
            {/* Garis lekuk helix dalam */}
            <path
              d="M 200 146 C 217 136, 231 152, 228 178 C 225 196, 214 212, 203 214"
              fill="none"
              stroke={WUDU_COLORS.skinStroke}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {/* Garis antihelix / tragus */}
            <path
              d="M 195 166 C 204 166, 208 176, 204 188 C 202 195, 197 198, 195 194"
              fill="none"
              stroke={WUDU_COLORS.skinStroke}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>

          {/* === RAMBUT 'IDZAR / ATI-ATI (arsiran halus natural, bukan balok gelap kaku) === */}
          <g>
            {/* Latar highlight lembut di area 'idzar */}
            <path
              d="M 119 124 C 127 158, 127 204, 118 244 L 152 238 C 159 202, 159 158, 152 122 Z"
              fill={WUDU_COLORS.zainabSoft}
              opacity={showIdzar ? 0.65 + 0.25 * pulse : 0.35}
              stroke={showIdzar ? WUDU_COLORS.zainab : WUDU_COLORS.zainabBorder}
              strokeWidth={showIdzar ? 2.8 : 1.6}
            />

            {/* Helaian/arsiran rambut halus natural */}
            <g clipPath="url(#idzar-hair-zone)" strokeLinecap="round" fill="none">
              <path
                d="M 126 124 C 134 156, 132 200, 125 240"
                stroke={WUDU_COLORS.hairSoft}
                strokeWidth={2.4}
                opacity={0.78}
              />
              <path
                d="M 131 124 C 140 158, 138 202, 130 241"
                stroke={WUDU_COLORS.hairDark}
                strokeWidth={2.8}
                opacity={0.86}
              />
              <path
                d="M 136 124 C 145 156, 143 198, 136 239"
                stroke={WUDU_COLORS.hairSoft}
                strokeWidth={2.2}
                opacity={0.74}
              />
              <path
                d="M 141 124 C 149 158, 148 198, 141 236"
                stroke={WUDU_COLORS.hairDark}
                strokeWidth={2.6}
                opacity={0.82}
              />
              <path
                d="M 146 126 C 153 156, 152 194, 146 232"
                stroke={WUDU_COLORS.hairSoft}
                strokeWidth={2.0}
                opacity={0.72}
              />
              {/* Anak rambut lembut di tepi depan */}
              <path
                d="M 123 142 C 127 166, 126 188, 121 214"
                stroke={WUDU_COLORS.hairSoft}
                strokeWidth={1.6}
                opacity={0.58}
              />
            </g>

            {/* Tetesan air tembus luar & dalam (zhahir & bathin) pada mode depth/summary */}
            {showDepth && (
              <g opacity={0.96}>
                {[150, 182, 214].map((cy, idx) => {
                  const waveX = Math.sin(frame * 0.22 + idx * 1.1) * 4;
                  return (
                    <circle
                      key={cy}
                      cx={139 + waveX}
                      cy={cy}
                      r={5.5}
                      fill="#FFFFFF"
                      stroke={WUDU_COLORS.water}
                      strokeWidth={2.4}
                    />
                  );
                })}
              </g>
            )}
          </g>
        </g>

        {/* === PANAH & LABEL KIRI: الْعِذَارُ (selalu jelas & terbaca sejak awal) === */}
        <g opacity={showIdzar ? 1 : 0.94}>
          <rect
            x={24}
            y={124}
            width={256}
            height={118}
            rx={24}
            fill={showIdzar ? WUDU_COLORS.zainabSoft : "#FFFFFF"}
            stroke={
              showIdzar ? WUDU_COLORS.zainab : WUDU_COLORS.zainabBorder
            }
            strokeWidth={3}
          />
          <text
            x={152}
            y={182}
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
            x={152}
            y={220}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={22}
            fontWeight={600}
            fill={COLORS.textPrimary}
          >
            Rambut sejajar telinga
          </text>
          <path
            d="M 280 184 L 392 192"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={3.8}
            markerEnd="url(#idzar-arrow-teal)"
          />
        </g>

        {/* === PANAH & LABEL KANAN ATAS: Area Putih === */}
        <g opacity={showWhiteArea ? 1 : 0.65}>
          <rect
            x={556}
            y={76}
            width={258}
            height={108}
            rx={24}
            fill={showWhiteArea ? WUDU_COLORS.waterSoft : "#FFFFFF"}
            stroke={showWhiteArea ? WUDU_COLORS.water : "#7DD3FC"}
            strokeWidth={3}
          />
          <text
            x={685}
            y={122}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={700}
            fill={WUDU_COLORS.water}
          >
            Area Putih
          </text>
          <text
            x={685}
            y={156}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={20}
            fontWeight={500}
            fill={COLORS.textPrimary}
          >
            Antara &apos;idzar &amp; telinga
          </text>
          <path
            d="M 556 136 L 468 178"
            fill="none"
            stroke={WUDU_COLORS.water}
            strokeWidth={3.8}
            markerEnd="url(#idzar-arrow-blue)"
          />
        </g>

        {/* === KARTU KANAN BAWAH: Wajib Luar & Dalam (Zhahir & Bathin) === */}
        <g opacity={showDepth ? 1 : 0}>
          <rect
            x={556}
            y={224}
            width={258}
            height={108}
            rx={24}
            fill={WUDU_COLORS.zainabSoft}
            stroke={WUDU_COLORS.zainabBorder}
            strokeWidth={3}
          />
          <text
            x={685}
            y={270}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={700}
            fill={WUDU_COLORS.zainab}
          >
            Luar &amp; Dalam
          </text>
          <text
            x={685}
            y={304}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={20}
            fontWeight={500}
            fill={COLORS.textPrimary}
          >
            Tembus ke kulit (walau lebat)
          </text>
          <path
            d="M 556 268 L 436 226"
            fill="none"
            stroke={WUDU_COLORS.zainab}
            strokeWidth={3.8}
            markerEnd="url(#idzar-arrow-teal)"
          />
        </g>
      </svg>
    </div>
  );
};

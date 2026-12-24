import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../config/theme";
import { WUDU_COLORS } from "../../config/wuduIdzar";

/**
 * Ilustrasi SVG minimalis untuk adegan pembuka (0–90 frame / 3 detik):
 * - Fatimah (kiri/tengah) sedang berwudu di depan keran air mengalir,
 *   menyelipkan rambut depan telinga ('idzar / ati-ati) ke belakang.
 * - Zainab (kanan) memperhatikan dengan tenang dari samping.
 */
export const WuduIntroIllustration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 110, mass: 1 },
  });

  // Gerakan halus tangan Fatimah menyelipkan rambut ke belakang
  const tuckProgress = interpolate(frame, [18, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const handOffsetX = interpolate(tuckProgress, [0, 1], [-12, 10]);
  const handOffsetY = interpolate(tuckProgress, [0, 1], [6, -6]);

  // Aliran tetesan air keran lembut
  const dropOffset1 = (frame * 3.8) % 110;
  const dropOffset2 = (frame * 3.8 + 55) % 110;
  const rippleScale = 0.6 + 0.45 * ((frame % 32) / 32);
  const rippleOpacity = interpolate(frame % 32, [0, 32], [0.65, 0]);

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transform: `translateY(${(1 - enter) * 24}px)`,
        opacity: enter,
      }}
    >
      <svg
        width={880}
        height={700}
        viewBox="0 0 880 700"
        style={{ display: "block", overflow: "visible" }}
      >
        {/* Kartu latar lingkaran lembut */}
        <circle cx={440} cy={350} r={300} fill="#FFFFFF" opacity={0.78} />
        <circle
          cx={440}
          cy={350}
          r={298}
          fill="none"
          stroke={COLORS.borderLight}
          strokeWidth={2}
        />

        {/* Lantai / meja wastafel */}
        <line
          x1={100}
          y1={560}
          x2={780}
          y2={560}
          stroke={COLORS.lineSubtle}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Keran air wudu di sebelah kiri */}
        <g transform="translate(135, 310)">
          {/* Pipa vertikal */}
          <rect
            x={0}
            y={70}
            width={18}
            height={180}
            rx={8}
            fill={COLORS.textSecondary}
            opacity={0.7}
          />
          {/* Leher keran */}
          <path
            d="M 10 90 L 10 55 Q 10 35 35 35 L 82 35 Q 98 35 98 52 L 98 68"
            fill="none"
            stroke={COLORS.textSecondary}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
          />
          {/* Handle keran */}
          <rect
            x={42}
            y={12}
            width={36}
            height={10}
            rx={5}
            fill={WUDU_COLORS.water}
          />
          <rect
            x={56}
            y={20}
            width={8}
            height={14}
            rx={4}
            fill={WUDU_COLORS.water}
          />
          {/* Aliran air lembut */}
          <path
            d="M 98 74 Q 100 120 98 186"
            fill="none"
            stroke={WUDU_COLORS.water}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Tetesan air bergerak */}
          <circle
            cx={98}
            cy={76 + dropOffset1}
            r={5.5}
            fill={WUDU_COLORS.water}
            opacity={0.85}
          />
          <circle
            cx={102}
            cy={76 + dropOffset2}
            r={4}
            fill={WUDU_COLORS.water}
            opacity={0.6}
          />
          {/* Wadah / baskom kecil */}
          <path
            d="M 48 188 L 154 188 Q 146 250 101 250 Q 56 250 48 188 Z"
            fill={WUDU_COLORS.waterSoft}
            stroke={WUDU_COLORS.water}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Riak air */}
          <ellipse
            cx={99}
            cy={188}
            rx={28 * rippleScale}
            ry={6 * rippleScale}
            fill="none"
            stroke={WUDU_COLORS.water}
            strokeWidth={2.5}
            opacity={rippleOpacity}
          />
        </g>

        {/* === FATIMAH (Tengah-Kiri, sedang berwudu & menyelipkan rambut ati-ati) === */}
        <g transform="translate(345, 165)">
          {/* Bahu & jilbab bawah */}
          <path
            d="M -68 395 C -68 290, -24 235, 34 235 C 92 235, 134 288, 138 395 Z"
            fill={WUDU_COLORS.hijabFatimah}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Kepala / siluet hijab samping menghadap kiri (ke keran) */}
          <path
            d="M 28 28 C 98 28, 132 82, 128 158 C 125 210, 108 242, 82 256 L -12 246 C -42 214, -46 150, -34 98 C -22 50, -8 28, 28 28 Z"
            fill={WUDU_COLORS.hijabFatimah}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
          />
          {/* Profil wajah samping minimalis menghadap kiri */}
          <path
            d="M 10 82 C -14 82, -32 104, -30 132 C -30 144, -44 156, -42 164 C -40 171, -28 171, -28 176 C -28 184, -34 190, -29 197 C -25 202, -28 214, -18 224 C -6 236, 22 236, 44 218 C 58 206, 62 178, 56 138 C 52 102, 34 82, 10 82 Z"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Rambut depan telinga ('idzar / ati-ati) yang sedang diselipkan */}
          <path
            d={`M 36 118 Q ${42 + handOffsetX * 0.25} 152, ${36 + handOffsetX * 0.35} 186`}
            fill="none"
            stroke={WUDU_COLORS.hairDark}
            strokeWidth={11}
            strokeLinecap="round"
          />
          {/* Highlight lembut di area 'idzar */}
          <ellipse
            cx={39}
            cy={152}
            rx={14}
            ry={32}
            fill={WUDU_COLORS.water}
            opacity={0.22 + 0.14 * Math.sin(frame * 0.12)}
          />
          {/* Garis telinga minimalis */}
          <path
            d="M 55 138 C 68 138, 69 172, 54 176"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Alis tenang & mata tertutup fokus */}
          <path
            d="M -18 128 Q -8 124 0 128"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M -16 142 Q -9 146 -2 142"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          {/* Lengan & tangan lembut menyelipkan rambut ke belakang telinga */}
          <path
            d={`M 8 270 Q ${-10 + handOffsetX * 0.4} 225, ${24 + handOffsetX} ${174 + handOffsetY}`}
            fill="none"
            stroke={WUDU_COLORS.skin}
            strokeWidth={20}
            strokeLinecap="round"
          />
          <path
            d={`M 8 270 Q ${-10 + handOffsetX * 0.4} 225, ${24 + handOffsetX} ${174 + handOffsetY}`}
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Jari ujung tangan */}
          <circle
            cx={29 + handOffsetX}
            cy={169 + handOffsetY}
            r={12}
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.5}
          />
          {/* Label nama Fatimah */}
          <rect
            x={-28}
            y={412}
            width={132}
            height={42}
            rx={21}
            fill={WUDU_COLORS.fatimahSoft}
            stroke={WUDU_COLORS.fatimahBorder}
            strokeWidth={2}
          />
          <text
            x={38}
            y={441}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={22}
            fontWeight={700}
            fill={WUDU_COLORS.fatimah}
          >
            Fatimah
          </text>
        </g>

        {/* Garis perhatian lembut antara Zainab dan area 'idzar */}
        <path
          d="M 596 294 Q 515 270 402 315"
          fill="none"
          stroke={WUDU_COLORS.zainab}
          strokeWidth={3}
          strokeDasharray="8 8"
          opacity={0.55 * tuckProgress}
        />

        {/* === ZAINAB (Kanan, memperhatikan dari samping) === */}
        <g transform="translate(650, 155)">
          {/* Bahu & jilbab bawah */}
          <path
            d="M -62 405 C -62 300, -18 245, 34 245 C 88 245, 128 298, 130 405 Z"
            fill={WUDU_COLORS.hijabZainab}
            stroke={WUDU_COLORS.zainab}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Kepala / siluet hijab menghadap kiri */}
          <path
            d="M 28 32 C 92 32, 124 84, 120 156 C 118 212, 98 244, 74 258 L -16 248 C -42 214, -46 152, -34 102 C -22 54, -8 32, 28 32 Z"
            fill={WUDU_COLORS.hijabZainab}
            stroke={WUDU_COLORS.zainab}
            strokeWidth={3}
          />
          {/* Profil wajah samping minimalis menghadap kiri */}
          <path
            d="M 10 86 C -14 86, -30 108, -28 134 C -28 146, -41 157, -39 165 C -37 171, -26 171, -26 176 C -26 184, -31 190, -27 196 C -23 202, -26 212, -16 222 C -4 234, 22 234, 42 216 C 54 204, 58 178, 52 140 C 48 106, 32 86, 10 86 Z"
            fill={WUDU_COLORS.skin}
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Alis & mata tenang memperhatikan */}
          <path
            d="M -17 130 Q -7 125 1 130"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle cx={-9} cy={142} r={3.5} fill={WUDU_COLORS.skinStroke} />
          {/* Senyum tipis hangat */}
          <path
            d="M -22 192 Q -14 196 -8 192"
            fill="none"
            stroke={WUDU_COLORS.skinStroke}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {/* Label nama Zainab */}
          <rect
            x={-28}
            y={422}
            width={126}
            height={42}
            rx={21}
            fill={WUDU_COLORS.zainabSoft}
            stroke={WUDU_COLORS.zainabBorder}
            strokeWidth={2}
          />
          <text
            x={35}
            y={451}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={22}
            fontWeight={700}
            fill={WUDU_COLORS.zainab}
          >
            Zainab
          </text>
        </g>

        {/* Label kecil konsep di atas area 'idzar */}
        <g opacity={tuckProgress}>
          <rect
            x={290}
            y={128}
            width={168}
            height={52}
            rx={26}
            fill={WUDU_COLORS.waterSoft}
            stroke={WUDU_COLORS.water}
            strokeWidth={2}
          />
          <text
            x={374}
            y={162}
            textAnchor="middle"
            fontFamily={FONTS.arabic}
            fontSize={30}
            fontWeight={700}
            fill={WUDU_COLORS.water}
            style={{ direction: "rtl", letterSpacing: 0 }}
          >
            الْعِذَارُ
          </text>
          <path
            d="M 374 180 L 382 280"
            fill="none"
            stroke={WUDU_COLORS.water}
            strokeWidth={2.5}
            strokeDasharray="5 5"
          />
        </g>
      </svg>
    </div>
  );
};

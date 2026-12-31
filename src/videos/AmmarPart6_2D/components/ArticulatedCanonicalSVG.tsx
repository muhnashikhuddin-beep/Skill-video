import React from "react";
import { AP6_COLORS } from "../theme";

export type ArticulatedRole = "ammar" | "bilal" | "umayyah";

export interface ArticulatedCanonicalSVGProps {
  role: ArticulatedRole;
  /** Tinggi render (rasio tetap 520:1000) */
  height: number;
  /** 1 = hadap kanan (asli), -1 = hadap kiri */
  flipX?: 1 | -1;
  /** Condong badan (derajat, positif = condong ke depan) */
  torsoLeanDeg?: number;
  /** Anggukan/tengadah kepala (derajat) */
  headTiltDeg?: number;
  /** Rotasi bahu depan (memegang pedang/tombak) */
  frontShoulderDeg?: number;
  /** Rotasi siku depan */
  frontElbowDeg?: number;
  /** Rotasi bahu belakang (penyeimbang) */
  backShoulderDeg?: number;
  /** Ayunan ekor sorban akibat angin/gerak (derajat) */
  turbanWaveDeg?: number;
  /** Gerak vertikal ringan (langkah / napas) */
  bobY?: number;
  /** Jenis senjata yang dipegang di tangan depan */
  weapon?: "none" | "sword" | "spear";
  /** Sudut bilah pedang relatif terhadap lengan (derajat; 166 = tusuk horizontal lurus saat lengan terentang) */
  swordAngleDeg?: number;
  /** Kelenturan senjata saat diayun/ditusuk (-1 sampai 1) */
  weaponFlex?: number;
  /** Intensitas kilatan gerak ayunan pedang (0..1) */
  swingArc?: number;
  /** Transparansi & filter CSS */
  opacity?: number;
  filter?: string;
  /** Kemiringan tubuh penuh (mis. Umayyah tumbang) */
  wholeTiltDeg?: number;
  /** Transform origin untuk rotasi tubuh penuh */
  wholeOrigin?: string;
  /** Skala tubuh penuh */
  wholeScale?: number;
}

/**
 * Pedang Arab melengkung (saif) fleksibel:
 * - Gagang berada tepat di (0, 0) genggaman tangan depan
 * - Bilah dapat melengkung halus mengikuti parameter `flex` (-1..1) saat diayun/ditusuk
 * - Sudut bilah mengikuti `angleDeg` agar bisa diarahkan mendatar untuk tusukan
 * - Opsional busur jejak gerak (swingArc) saat tebasan/tusukan cepat
 */
const FlexibleSword: React.FC<{
  flex: number;
  angleDeg?: number;
  swingArc?: number;
  bladeColor?: string;
}> = ({ flex, angleDeg = 128, swingArc = 0, bladeColor = "#E6E4DC" }) => {
  const tipBend = flex * 22;
  const midBend = flex * 10;

  return (
    <g transform={`translate(2 22) rotate(${angleDeg})`}>
      {/* Jejak gerak ayunan / tusukan */}
      {swingArc > 0.04 && (
        <path
          d={`M -16 -38 Q 28 ${-130 + tipBend * 0.4} ${6 + tipBend} ${-205}`}
          fill="none"
          stroke="#FFF9E6"
          strokeWidth={18 * swingArc}
          strokeLinecap="round"
          opacity={swingArc * 0.48}
        />
      )}

      {/* Gagang & pelindung tangan (crossguard emas) */}
      <rect x={-5} y={-2} width={10} height={36} rx={3} fill="#4D2D1E" />
      <rect x={-7} y={30} width={14} height={9} rx={4} fill={AP6_COLORS.highlight} />
      <path d="M -22 -4 Q 0 -10 22 -4 L 18 4 Q 0 1 -18 4 Z" fill={AP6_COLORS.highlight} />
      <circle cx={0} cy={38} r={6} fill="#9D7530" />

      {/* Bilah pedang lentur (quadratic bezier yang ikut melengkung mengikuti inersia) */}
      <path
        d={`M -6 -4 Q ${-14 + midBend} -96 ${tipBend} -196 Q ${20 + midBend * 1.1} -106 8 -4 Z`}
        fill={bladeColor}
      />
      {/* Kilau sisi tajam */}
      <path
        d={`M -1 -8 Q ${-6 + midBend} -92 ${tipBend} -196 Q ${10 + midBend * 1.05} -102 5 -8 Z`}
        fill="#FFFFFF"
        opacity={0.72}
      />
      {/* Alur tengah bilah (fuller) */}
      <path
        d={`M 1 -16 Q ${-1 + midBend * 0.9} -92 ${tipBend * 0.72} -154`}
        fill="none"
        stroke="#8C897F"
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.55}
      />
    </g>
  );
};

/**
 * Tombak fleksibel dengan batang yang bisa melengkung halus & kain panji berkibar
 */
export const FlexibleSpear: React.FC<{
  flex: number;
  length?: number;
  flagColor?: string;
}> = ({ flex, length = 260, flagColor }) => {
  const b = flex * 20;
  return (
    <g>
      <path
        d={`M 0 26 Q ${b * 0.6} ${-length * 0.45} ${b} ${-length}`}
        fill="none"
        stroke="#4B3424"
        strokeWidth={7}
        strokeLinecap="round"
      />
      {/* Kain bendera kecil fleksibel */}
      {flagColor && (
        <path
          d={`M ${b * 0.88} ${-length + 28} Q ${b + 26} ${-length + 34 + flex * 12} ${b + 44} ${-length + 48 - flex * 10} L ${b * 0.9} ${-length + 58} Z`}
          fill={flagColor}
          opacity={0.85}
        />
      )}
      {/* Mata tombak baja */}
      <polygon
        points={`${b},${-length - 36} ${b - 10},${-length + 4} ${b},${-length + 14} ${b + 10},${-length + 4}`}
        fill="#DFDCD4"
      />
      <polygon
        points={`${b},${-length - 36} ${b},${-length + 14} ${b + 10},${-length + 4}`}
        fill="#9B978C"
      />
    </g>
  );
};

/**
 * Komponen karakter SVG kanonis dengan persendian AKTIF (non-statis):
 * Memakai path geometry & palet IDENTIK dari:
 * - public/images/ammar/characters/ammar.svg
 * - public/images/ammar/characters/bilal.svg
 * - public/images/ammar/characters/umayyah-bin-khalaf.svg
 *
 * Fitur animasi:
 * - Sorban ekor bergerak dengan phase lag / tiupan angin (`turbanWaveDeg`)
 * - Bahu & siku depan berputar membawa pedang/tombak fleksibel
 * - Condong badan (`torsoLeanDeg`) & gerak kepala (`headTiltDeg`)
 */
export const ArticulatedCanonicalSVG: React.FC<ArticulatedCanonicalSVGProps> = ({
  role,
  height,
  flipX = 1,
  torsoLeanDeg = 0,
  headTiltDeg = 0,
  frontShoulderDeg = 0,
  frontElbowDeg = -19,
  backShoulderDeg = -4,
  turbanWaveDeg = 0,
  bobY = 0,
  weapon = "none",
  swordAngleDeg = 128,
  weaponFlex = 0,
  swingArc = 0,
  opacity = 1,
  filter,
  wholeTiltDeg = 0,
  wholeOrigin = "50% 94%",
  wholeScale = 1,
}) => {
  const width = Math.round(height * 0.52);

  if (role === "bilal") {
    return (
      <svg
        width={width}
        height={height}
        viewBox="-130 -20 260 500"
        style={{
          display: "block",
          overflow: "visible",
          opacity,
          filter,
          transformOrigin: wholeOrigin,
          transform: `translateY(${bobY}px) rotate(${wholeTiltDeg}deg) scale(${flipX * wholeScale}, ${wholeScale})`,
        }}
      >
        <g id="BilalArticulated">
          {/* Jubah belakang berkibar halus */}
          <g transform={`translate(-26 115) rotate(${turbanWaveDeg * 0.45}) translate(26 -115)`}>
            <path fill="#852e25" d="M-26 115Q-60 118 -65 189Q-71 275 -100.0 360Q-66 375 -15 342L16 136Z" />
            <path fill="#b3442b" d="M-45 151Q-55 262 -93.0 345Q-61 313 -45 252Z" />
          </g>
          {/* Kaki */}
          <g id="kaki">
            <path fill="#603730" d="M-35 274L39 274L-7.0 425.0l-31 2Z" />
            <g transform="translate(-22.0 460.0)">
              <path fill="#4b2824" d="M-11 -39L10 -39L11 -16Q15 -10 31 -8Q38 -7 36 -2L-14 -2Z" />
              <path fill="#351f1b" d="M-15 -6Q12 -2 37 -6Q40 -1 34 0H-14ZM-12 -21L12 -19L12 -14L-12 -16ZM12 -4L17 -12L25 -10L21 -4Z" />
              <path fill="#c38c52" d="M-9 -20L12 -19V-18Z" />
            </g>
            <path fill="#905437" d="M-35 274L39 274L37.0 425l-31 2Z" />
            <g transform="translate(22.0 460)">
              <path fill="#75402f" d="M-11 -39L10 -39L11 -16Q15 -10 31 -8Q38 -7 36 -2L-14 -2Z" />
              <path fill="#351f1b" d="M-15 -6Q12 -2 37 -6Q40 -1 34 0H-14ZM-12 -21L12 -19L12 -14L-12 -16ZM12 -4L17 -12L25 -10L21 -4Z" />
              <path fill="#c38c52" d="M-9 -20L12 -19V-18Z" />
            </g>
          </g>
          {/* Gamis bawah */}
          <g id="jubah">
            <path fill="#b57a50" d="M-52 207Q-62 300 -83.0 389.0Q-15 416.0 83 386.0Q53 278 52 203Z" />
            <path fill="#905437" d="M-52 206L8 215L-31 369.0L-6 315L-12 399.0Q-57 398.0 -83.0 389.0Q-61 290 -52 206" />
            <path fill="#603730" d="M-34 242L-74.0 389.0L-57.0 393.0Z" />
            <path fill="#ebb272" d="M46 226L83 386.0L65 391.0L34 288L40 392.0L21 397.0Z" />
          </g>
          {/* Badan atas */}
          <g transform={`translate(0 218) rotate(${-1 + torsoLeanDeg}) translate(0 -218)`} id="badan">
            <g transform={`translate(30 136) rotate(${backShoulderDeg})`} id="lengan-belakang">
              <path fill="#905437" d="M-26 11Q-30 -21 -1 -23Q23 -24 24 10L20 81Q-3 92 -26 80Z" />
              <path fill="#603730" d="M-26 1Q-18 50 8 66L-15 61L10 81L-26 82Z" />
              <path fill="#b57a50" d="M-5 -22Q29 -25 23 28L19 58Q16 -15 -5 -22" />
              <g transform="translate(0 77) rotate(-15)">
                <path fill="#905437" d="M-21 -13Q0 -24 18 -10L16 61L-18 61Z" />
                <path fill="#603730" d="M-21 -8L-5 51L15 55L15 64L-20 65Z" />
                <path fill="#852e25" d="M-20 51H17V59H-20Z" />
                <g transform="translate(0 63)">
                  <path fill="#4b2824" d="M-10 0L11 0L12 15L16 29Q14 36 10 28L7 22L6 42Q-2 47 -9 37L-13 18Z" />
                  <path fill="#75402f" d="M7 1L10 1L11 16L15 29L12 28L6 17Z" />
                </g>
              </g>
            </g>
            <path fill="#4b2824" d="M-21 63L-24 115L23 129L18 76Z" />
            <path fill="#b57a50" d="M-20 96 Q-72 101 -52 171L-52 224L52 224Q48 193 56 165Q61 122 19 102L12 126Z" />
            <path fill="#ebb272" d="M21 113Q69 136 52 186L46 209L26 207L37 177Z" />
            <path fill="#905437" d="M-39 131L28 205L-47 180Z" />
            <path fill="#852e25" d="M-30 92Q-10 118 28 111L52 129Q31 146 5 141L-51 126Z" />
            <path fill="#b3442b" d="M-29 93Q-4 114 29 108L46 124Q-8 120 -42 100Z" />
            <path fill="#f47c45" d="M-21 99Q2 111 31 109L37 116Z" />
            <path fill="#502d24" d="M-54 201Q0 218 54 200V225Q0 237 -55 223Z" />
            <path fill="#98603b" d="M-52 206Q-2 222 52 204V211Q-8 225 -52 210Z" />
            <path fill="#ebbe70" d="M25 210L43 207L42 221L24 224ZM29 213L39 211V218L29 220Z" />
            {/* Kepala + Ekor Sorban BERGERAK */}
            <g transform={`translate(0 94) rotate(${5 + headTiltDeg}) translate(0 -94)`} id="kepala">
              <path fill="#75402f" d="M-29 24Q-9 4 34 23L38 48L46 61L39 64L38 81Q32 94 9 88L-20 69Z" />
              <path fill="#a55d3c" d="M12 32L33 30L38 48L46 61L35 60L32 51L17 52L25 59L35 62L22 70L8 61Z" />
              <path fill="#20191b" d="M-31 31L9 30L2 43L1 62L-18 73L-31 64Z" />
              <path fill="#20191b" d="M-10 53L2 55Q9 72 25 68L37 65L42 71L32 70L39 75Q44 93 30 106L6 97Q-9 87 -12 69Z" />
              <path fill="#75402f" d="M-4 54Q-16 42 -17 56Q-15 70 -4 67Z" />
              <path fill="#4b2824" d="M-13 57Q-11 50 -6 58Q-10 57 -8 63Z" />
              <path fill="#20191b" d="M13 45Q18 37 33 42L34 46Q19 43 13 45Z" />
              <g transform="translate(25 50)">
                <path fill="#fff0cb" d="M-8 0Q-2 -5 6 0Q1 5 -8 0" />
                <ellipse fill="#20191b" cx="3" cy="0" rx="3" ry="3" />
              </g>
              <path fill="#20191b" d="M16 51Q22 44 33 50Q23 48 16 51" />
              {/* Ekor sorban berputar mengikuti angin */}
              <g transform={`translate(-22 43) rotate(${turbanWaveDeg}) translate(22 -43)`}>
                <path fill="#291d20" d="M-28 47Q-44 86 -41 110L-16 95L-12 39Z" />
                <path fill="#63372b" d="M-26 48Q-38 82 -34 102L-22 92L-16 45Z" opacity={0.65} />
              </g>
              <path fill="#372125" d="M-31 51Q-58 43 -43 10Q-32 -11 9 -7Q45 -8 43 29L-5 40Z" />
              <path fill="#63372b" d="M-46 26Q-43 -5 -5 -6Q22 7 40 13L41 25Q-14 0 -46 26" />
              <path fill="#905135" d="M-39 12Q-25 -4 1 -6L32 5Q-9 0 -39 12" />
              <path fill="#a75432" d="M-40 39Q-22 28 43 17V25Q-9 31 -35 45Z" />
            </g>
            {/* Lengan depan + PEDANG/TOMBAK FLEKSIBEL */}
            <g transform={`translate(-23 136) rotate(${frontShoulderDeg})`} id="lengan-depan">
              <path fill="#b57a50" d="M-26 11Q-30 -21 -1 -23Q23 -24 24 10L20 81Q-3 92 -26 80Z" />
              <path fill="#905437" d="M-26 1Q-18 50 8 66L-15 61L10 81L-26 82Z" />
              <path fill="#ebb272" d="M-5 -22Q29 -25 23 28L19 58Q16 -15 -5 -22" />
              <g transform={`translate(0 77) rotate(${frontElbowDeg})`}>
                <path fill="#b57a50" d="M-21 -13Q0 -24 18 -10L16 61L-18 61Z" />
                <path fill="#905437" d="M-21 -8L-5 51L15 55L15 64L-20 65Z" />
                <path fill="#852e25" d="M-20 51H17V59H-20Z" />
                <g transform="translate(0 63)">
                  {weapon === "sword" && <FlexibleSword flex={weaponFlex} angleDeg={swordAngleDeg} swingArc={swingArc} />}
                  {weapon === "spear" && <FlexibleSpear flex={weaponFlex} flagColor={AP6_COLORS.accent} />}
                  <path fill="#75402f" d="M-10 0L11 0L12 15L16 29Q14 36 10 28L7 22L6 42Q-2 47 -9 37L-13 18Z" />
                  <path fill="#a55d3c" d="M7 1L10 1L11 16L15 29L12 28L6 17Z" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (role === "ammar") {
    return (
      <svg
        width={width}
        height={height}
        viewBox="-130 -20 260 500"
        style={{
          display: "block",
          overflow: "visible",
          opacity,
          filter,
          transformOrigin: wholeOrigin,
          transform: `translateY(${bobY + height * 0.122}px) rotate(${wholeTiltDeg}deg) scale(${flipX * 1.14 * wholeScale}, ${1.14 * wholeScale})`,
        }}
      >
        <g transform="scale(-0.875 0.875)" id="AmmarArticulated">
          {/* Jubah belakang berkibar halus */}
          <g transform={`translate(-25 103) rotate(${turbanWaveDeg * 0.45}) translate(25 -103)`}>
            <path fill="#103e3f" d="M-25 103Q-55 196 -80.8 293L-52.8 288L9 112Z" />
          </g>
          <g id="kaki">
            <path fill="#87705b" d="M-35 274L39 274L-7.0 425.0l-31 2Z" />
            <g transform="translate(-22.0 460.0)">
              <path fill="#8e492e" d="M-11 -39L10 -39L11 -16Q15 -10 31 -8Q38 -7 36 -2L-14 -2Z" />
              <path fill="#351f1b" d="M-15 -6Q12 -2 37 -6Q40 -1 34 0H-14ZM-12 -21L12 -19L12 -14L-12 -16ZM12 -4L17 -12L25 -10L21 -4Z" />
              <path fill="#c38c52" d="M-9 -20L12 -19V-18Z" />
            </g>
            <path fill="#c6aa85" d="M-35 274L39 274L37.0 425l-31 2Z" />
            <g transform="translate(22.0 460)">
              <path fill="#c17a49" d="M-11 -39L10 -39L11 -16Q15 -10 31 -8Q38 -7 36 -2L-14 -2Z" />
              <path fill="#351f1b" d="M-15 -6Q12 -2 37 -6Q40 -1 34 0H-14ZM-12 -21L12 -19L12 -14L-12 -16ZM12 -4L17 -12L25 -10L21 -4Z" />
              <path fill="#c38c52" d="M-9 -20L12 -19V-18Z" />
            </g>
          </g>
          <g id="jubah">
            <path fill="#ead6ae" d="M-41 207Q-51 300 -60.8 390.5Q-15 417.5 65 387.5Q35 278 41 203Z" />
            <path fill="#c6aa85" d="M-41 206L8 215L-31 370.5L-6 315L-12 400.5Q-57 399.5 -60.8 390.5Q-50 290 -41 206" />
            <path fill="#87705b" d="M-34 242L-51.8 390.5L-34.8 394.5Z" />
            <path fill="#fff5d9" d="M35 226L65 387.5L47 392.5L34 288L40 393.5L21 398.5Z" />
          </g>
          <g transform={`translate(0 219.5) rotate(${-0.45 + torsoLeanDeg}) translate(0 -218)`} id="badan">
            <g transform={`translate(30 136) rotate(${backShoulderDeg})`} id="lengan-belakang">
              <path fill="#c6aa85" d="M-26 11Q-30 -21 -1 -23Q23 -24 24 10L20 81Q-3 92 -26 80Z" />
              <path fill="#87705b" d="M-26 1Q-18 50 8 66L-15 61L10 81L-26 82Z" />
              <path fill="#ead6ae" d="M-5 -22Q29 -25 23 28L19 58Q16 -15 -5 -22" />
              <g transform="translate(0 77) rotate(-15)">
                <path fill="#c6aa85" d="M-21 -13Q0 -24 18 -10L16 61L-18 61Z" />
                <path fill="#87705b" d="M-21 -8L-5 51L15 55L15 64L-20 65Z" />
                <path fill="#103e3f" d="M-20 51H17V59H-20Z" />
                <g transform="translate(0 63)">
                  <path fill="#8e492e" d="M-10 0L11 0L12 15L16 29Q14 36 10 28L7 22L6 42Q-2 47 -9 37L-13 18Z" />
                  <path fill="#c17a49" d="M7 1L10 1L11 16L15 29L12 28L6 17Z" />
                </g>
              </g>
            </g>
            <path fill="#8e492e" d="M-21 63L-24 115L23 129L18 76Z" />
            <path fill="#ead6ae" d="M-20 96 Q-72 101 -41 171L-41 224L41 224Q37 193 45 165Q50 122 19 102L12 126Z" />
            <path fill="#fff5d9" d="M21 113Q58 136 41 186L35 209L26 207L37 177Z" />
            <path fill="#c6aa85" d="M-39 131L28 205L-47 180Z" />
            <path fill="#103e3f" d="M-30 92Q-10 118 28 111L41 129Q31 146 5 141L-51 126Z" />
            <path fill="#17645c" d="M-29 93Q-4 114 29 108L46 124Q-8 120 -42 100Z" />
            <path fill="#409986" d="M-21 99Q2 111 31 109L37 116Z" />
            <path fill="#17645c" d="M26 117Q12 152 -42 209L-10 218Q35 179 44 129Z" />
            <path fill="#409986" d="M40 128Q20 175 -19 212Q26 179 43 133Z" />
            <path fill="#502d24" d="M-43 201Q0 218 43 200V225Q0 237 -44 223Z" />
            <path fill="#98603b" d="M-41 206Q-2 222 41 204V211Q-8 225 -41 210Z" />
            <path fill="#ebbe70" d="M25 210L43 207L42 221L24 224ZM29 213L39 211V218L29 220Z" />
            <path fill="#103e3f" d="M-22 224Q-24 258 -28.8 324L-6 312L-2 226Z" />
            <path fill="#17645c" d="M-12 225Q-14 273 -18.8 310L-2 300L-2 225Z" />
            {/* Kepala + Ekor Sorban BERGERAK */}
            <g transform={`translate(0 94) rotate(${-9 + headTiltDeg}) translate(0 -94) scale(0.95 1)`} id="kepala">
              <path fill="#c17a49" d="M-29 24Q-9 4 34 23L38 48L46 61L39 64L38 81Q32 94 9 88L-20 69Z" />
              <path fill="#f7ae6e" d="M12 32L33 30L38 48L46 61L35 60L32 51L17 52L25 59L35 62L22 70L8 61Z" />
              <path fill="#39211d" d="M-31 31L9 30L2 43L1 62L-18 73L-31 64Z" />
              <path fill="#39211d" d="M-9 52L1 56Q8 79 27 70L36 66L41 70L31 70L38 74L36 88L24 95Q-9 88 -9 52Z" />
              <path fill="#c17a49" d="M-4 54Q-16 42 -17 56Q-15 70 -4 67Z" />
              <path fill="#8e492e" d="M-13 57Q-11 50 -6 58Q-10 57 -8 63Z" />
              <path fill="#39211d" d="M13 45Q18 37 33 42L34 46Q19 43 13 45Z" />
              <g transform="translate(25 50)">
                <path fill="#fff0cb" d="M-8 0Q-2 -5 6 0Q1 5 -8 0" />
                <ellipse fill="#39211d" cx="3" cy="0" rx="3" ry="3" />
              </g>
              <path fill="#39211d" d="M16 51Q22 44 33 50Q23 48 16 51" />
              {/* Ekor sorban bergerak mengikuti angin */}
              <g transform={`translate(-27 41) rotate(${turbanWaveDeg}) translate(27 -41)`}>
                <path fill="#f4d9aa" d="M-27 41Q-48 47 -48 61L-36 59Q-36 78 -51 93L-31 88Q-14 69 -20 42Z" />
              </g>
              <path fill="#d9bc8c" d="M-39 48Q-54 29 -34 14Q-27 -4 -7 0Q33 -6 41 18L43 31L-12 38Z" />
              <path fill="#fff4d5" d="M-37 27Q-25 -2 15 1Q32 2 39 17Q8 6 -37 27M-41 33Q-3 12 41 20L43 26Q-4 24 -36 40Z" />
              <path fill="#967043" d="M-37 43L41 26L42 31L-31 49Z" />
            </g>
            {/* Lengan depan + PEDANG/TOMBAK FLEKSIBEL */}
            <g transform={`translate(-23 136) rotate(${frontShoulderDeg})`} id="lengan-depan">
              <path fill="#ead6ae" d="M-26 11Q-30 -21 -1 -23Q23 -24 24 10L20 81Q-3 92 -26 80Z" />
              <path fill="#c6aa85" d="M-26 1Q-18 50 8 66L-15 61L10 81L-26 82Z" />
              <path fill="#fff5d9" d="M-5 -22Q29 -25 23 28L19 58Q16 -15 -5 -22" />
              <g transform={`translate(0 77) rotate(${frontElbowDeg})`}>
                <path fill="#ead6ae" d="M-21 -13Q0 -24 18 -10L16 61L-18 61Z" />
                <path fill="#c6aa85" d="M-21 -8L-5 51L15 55L15 64L-20 65Z" />
                <path fill="#103e3f" d="M-20 51H17V59H-20Z" />
                <g transform="translate(0 63)">
                  {weapon === "sword" && <FlexibleSword flex={weaponFlex} angleDeg={swordAngleDeg} swingArc={swingArc} />}
                  {weapon === "spear" && <FlexibleSpear flex={weaponFlex} flagColor={AP6_COLORS.highlight} />}
                  <path fill="#c17a49" d="M-10 0L11 0L12 15L16 29Q14 36 10 28L7 22L6 42Q-2 47 -9 37L-13 18Z" />
                  <path fill="#f7ae6e" d="M7 1L10 1L11 16L15 29L12 28L6 17Z" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    );
  }

  // Umayyah bin Khalaf (memakai path & warna persis umayyah-bin-khalaf.svg + sorban bergerak & pedang/tombak lentur)
  return (
    <svg
      width={width}
      height={height}
      viewBox="-130 -20 260 500"
      style={{
        display: "block",
        overflow: "visible",
        opacity,
        filter,
        transformOrigin: wholeOrigin,
        transform: `translateY(${bobY}px) rotate(${wholeTiltDeg}deg) scale(${flipX * wholeScale}, ${wholeScale})`,
      }}
    >
      <g id="UmayyahArticulated">
        <g transform={`translate(-34 114) rotate(${turbanWaveDeg * 0.4}) translate(34 -114)`}>
          <path fill="#3e2629" d="M-34 114Q-78 124 -86 204Q-96 292 -112 372Q-68 390 -12 348L24 132Z" />
          <path fill="#5c363a" d="M-54 152Q-68 265 -104 356Q-66 324 -50 256Z" />
        </g>
        <g id="kaki">
          <path fill="#5f4437" d="M-40 274L44 274L-6 426L-44 428Z" />
          <g transform="translate(-25 460)">
            <path fill="#7c4732" d="M-12 -39L11 -39L13 -16Q17 -10 33 -8Q40 -7 38 -2L-15 -2Z" />
            <path fill="#2a1917" d="M-16 -6Q12 -2 39 -6Q42 -1 36 0H-15ZM-13 -21L13 -19L13 -14L-13 -16ZM13 -4L18 -12L26 -10L22 -4Z" />
            <path fill="#d4a253" d="M-10 -20L13 -19V-18Z" />
          </g>
          <path fill="#8b6654" d="M-38 274L46 274L42 426L8 428Z" />
          <g transform="translate(24 460)">
            <path fill="#a36243" d="M-12 -39L11 -39L13 -16Q17 -10 33 -8Q40 -7 38 -2L-15 -2Z" />
            <path fill="#2a1917" d="M-16 -6Q12 -2 39 -6Q42 -1 36 0H-15ZM-13 -21L13 -19L13 -14L-13 -16ZM13 -4L18 -12L26 -10L22 -4Z" />
            <path fill="#d4a253" d="M-10 -20L13 -19V-18Z" />
          </g>
        </g>
        <g id="jubah">
          <path fill="#7c563a" d="M-64 205Q-78 302 -96 392Q-12 422 92 388Q64 278 62 203Z" />
          <path fill="#5d3f2a" d="M-64 206L10 215L-34 372L-6 316L-16 402Q-66 401 -96 392Q-72 290 -64 206Z" />
          <path fill="#422c1d" d="M-44 242L-86 392L-66 396Z" />
          <path fill="#a3754e" d="M54 226L92 388L72 394L40 288L46 394L26 400Z" />
          <path fill="#d6a856" d="M-93 374Q-12 402 89 372L91 382Q-12 412 -95 384Z" opacity="0.9" />
          <path fill="#5c363a" d="M-10 220L10 220L18 398L-4 402Z" opacity="0.5" />
        </g>
        <g transform={`translate(0 218) rotate(${-0.5 + torsoLeanDeg}) translate(0 -218)`} id="badan">
          <g transform={`translate(38 136) rotate(${backShoulderDeg})`} id="lengan-belakang">
            <path fill="#5d3f2a" d="M-28 11Q-32 -22 -1 -24Q25 -25 26 10L22 81Q-3 92 -28 80Z" />
            <path fill="#422c1d" d="M-28 1Q-18 50 8 66L-16 61L10 81L-28 82Z" />
            <path fill="#a3754e" d="M-5 -23Q31 -26 25 28L21 58Q17 -15 -5 -23" />
            <g transform="translate(0 77) rotate(-14)">
              <path fill="#5d3f2a" d="M-22 -13Q0 -24 19 -10L17 61L-19 61Z" />
              <path fill="#422c1d" d="M-22 -8L-5 51L16 55L16 64L-21 65Z" />
              <path fill="#5c363a" d="M-21 51H18V60H-21Z" />
              <g transform="translate(0 63)">
                <path fill="#8b5539" d="M-11 0L12 0L13 15L17 29Q15 36 11 28L7 22L6 42Q-2 47 -10 37L-14 18Z" />
                <path fill="#b87852" d="M7 1L11 1L12 16L16 29L13 28L6 17Z" />
              </g>
            </g>
          </g>
          <path fill="#8b5539" d="M-24 64L-28 116L27 129L22 76Z" />
          <path fill="#7c563a" d="M-26 96Q-84 102 -64 172L-64 226L64 226Q60 192 68 164Q73 122 24 102L14 126Z" />
          <path fill="#a3754e" d="M24 112Q78 136 62 186L56 210L34 208L46 177Z" />
          <path fill="#5d3f2a" d="M-46 130L32 206L-58 180Z" />
          <path fill="#5c363a" d="M-38 90Q-12 120 34 110L64 130Q36 150 6 144L-62 126Z" />
          <path fill="#7d4a50" d="M-36 92Q-6 115 34 107L56 125Q-10 120 -52 99Z" />
          <path fill="#d6a856" d="M-26 98Q2 112 36 109L43 116Z" />
          <path fill="#38221e" d="M-66 198Q0 220 66 197V229Q0 242 -67 226Z" />
          <path fill="#d6a856" d="M-64 206Q0 225 64 204V212Q0 232 -64 214Z" />
          <path fill="#e8c373" d="M24 209L48 205L47 224L23 227ZM29 213L42 211V219L29 221Z" />
          {/* Kepala + Ekor Sorban BERGERAK */}
          <g transform={`translate(0 94) rotate(${1 + headTiltDeg}) translate(0 -94)`} id="kepala">
            <path fill="#b87852" d="M-32 24Q-9 3 36 22L42 48L49 62L42 66L40 84Q32 98 8 92L-24 72Z" />
            <path fill="#d99a70" d="M12 31L35 29L42 48L49 62L38 61L34 51L17 52L27 60L37 63L22 72L8 62Z" />
            <path fill="#2c2422" d="M-34 32L10 30L2 44L1 63L-20 75L-34 65Z" />
            <path fill="#2c2422" d="M-14 52L2 56Q10 82 28 73L41 68L45 74L34 74L42 81Q43 102 22 114L-4 102Q-17 88 -16 68Z" />
            <path fill="#6d645d" d="M-4 82Q8 95 26 92Q18 104 4 101Z" opacity="0.65" />
            <path fill="#8b5539" d="M-4 54Q-16 42 -17 56Q-15 70 -4 67Z" />
            <path fill="#5d3322" d="M-13 57Q-11 50 -6 58Q-10 57 -8 63Z" />
            <path fill="#2c2422" d="M12 43Q22 38 36 45L35 49Q22 44 12 47Z" />
            <g transform="translate(26 51)">
              <path fill="#f5e8ce" d="M-8 0Q-2 -4 6 0Q1 4 -8 0" />
              <ellipse fill="#201919" cx="3" cy="0" rx="2.7" ry="2.7" />
            </g>
            <path fill="#2c2422" d="M15 51Q22 46 33 51Q22 49 15 51" />
            <g transform={`translate(-28 43) rotate(${turbanWaveDeg}) translate(28 -43)`}>
              <path fill="#3e2629" d="M-32 46Q-50 86 -46 114L-20 96L-15 38Z" />
            </g>
            <path fill="#5c363a" d="M-38 50Q-68 38 -52 6Q-38 -18 12 -14Q54 -14 50 28L-6 40Z" />
            <path fill="#7d4a50" d="M-55 26Q-50 -8 -6 -10Q28 5 46 12L48 25Q-18 -2 -55 26Z" />
            <path fill="#9d646b" d="M-46 11Q-28 -7 2 -10L38 4Q-10 -2 -46 11Z" />
            <path fill="#d6a856" d="M-46 39Q-22 27 50 16V25Q-10 32 -40 46Z" />
          </g>
          {/* Lengan depan + perisai / pedang */}
          <g transform={`translate(-32 136) rotate(${frontShoulderDeg})`} id="lengan-depan">
            <path fill="#7c563a" d="M-28 11Q-32 -22 -1 -24Q25 -25 26 10L22 81Q-3 92 -28 80Z" />
            <path fill="#5d3f2a" d="M-28 1Q-18 50 8 66L-16 61L10 81L-28 82Z" />
            <path fill="#a3754e" d="M-5 -23Q31 -26 25 28L21 58Q17 -15 -5 -23" />
            <g transform={`translate(0 77) rotate(${frontElbowDeg})`}>
              <path fill="#7c563a" d="M-22 -13Q0 -24 19 -10L17 61L-19 61Z" />
              <path fill="#5d3f2a" d="M-22 -8L-5 51L16 55L16 64L-21 65Z" />
              <path fill="#5c363a" d="M-21 51H18V60H-21Z" />
              <g transform="translate(0 63)">
                {weapon === "sword" && <FlexibleSword flex={weaponFlex} angleDeg={swordAngleDeg} swingArc={swingArc} bladeColor="#D8D2C8" />}
                {weapon === "spear" && <FlexibleSpear flex={weaponFlex} flagColor={AP6_COLORS.danger} />}
                <path fill="#b87852" d="M-11 0L12 0L13 15L17 29Q15 36 11 28L7 22L6 42Q-2 47 -10 37L-14 18Z" />
                <path fill="#d99a70" d="M7 1L11 1L12 16L16 29L13 28L6 17Z" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};

import React, { useId } from "react";
import { AP6_COLORS } from "../theme";

export type CompanionRole = "ammar" | "sahabat" | "bilal";
export type CompanionPose =
  | "walk-1brick"
  | "run-2bricks"
  | "kneel-calm"
  | "stand-dignified"
  | "look-up";

export interface Companion2DProps {
  role: CompanionRole;
  pose: CompanionPose;
  /** Phase siklus jalan/lari/napas dalam radian */
  cycleRad?: number;
  /** Kedip kelopak mata 0 = terbuka, 1 = tertutup */
  blink?: number;
  /** Sudut anggukan/mendongak kepala tambahan (derajat) */
  headTiltDeg?: number;
  /** Jumlah debu pada sorban (0–1) */
  dustLevel?: number;
  /** Facing: 1 = menghadap kanan, -1 = menghadap kiri */
  facing?: 1 | -1;
  /** Lebar render piksel (proporsional viewBox 240x320) */
  width?: number;
  /** Tampilkan bayangan sentuh di tanah */
  showGroundShadow?: boolean;
  /** Progress transisi kepala menengadah (khusus look-up) */
  lookUpProgress?: number;
}

interface RoleConfig {
  skin: string;
  skinShade: string;
  robe: string;
  robeShade: string;
  robeTrim: string;
  cloak: string;
  turban: string;
  turbanBand: string;
  beard: string;
  shoulderScale: number;
  headScale: number;
  beardPath: string;
  turbanStyle: "wrapped" | "draped" | "headband";
  browThickness: number;
}

const ROLE_CONFIG: Record<CompanionRole, RoleConfig> = {
  // Ammar: ramping & gesit, sorban lilit emas, janggut pendek rapi
  ammar: {
    skin: AP6_COLORS.skinWarm,
    skinShade: "#AD7750",
    robe: AP6_COLORS.robeCream,
    robeShade: "#DDD3BE",
    robeTrim: AP6_COLORS.accent,
    cloak: AP6_COLORS.robeSage,
    turban: "#F6F1E5",
    turbanBand: AP6_COLORS.highlight,
    beard: "#3B2D22",
    shoulderScale: 0.98,
    headScale: 1.0,
    beardPath: "M -11 12 Q 6 30 23 13 Q 21 26 5 28 Q -12 27 -17 14 Z",
    turbanStyle: "wrapped",
    browThickness: 2.5,
  },
  // Sahabat lain: sedikit lebih lebar & tenang, sorban terjuntai lembut, janggut lebih penuh
  sahabat: {
    skin: AP6_COLORS.skinLight,
    skinShade: "#BA8E6A",
    robe: AP6_COLORS.robeSand,
    robeShade: "#C5B290",
    robeTrim: AP6_COLORS.robeBrown,
    cloak: "#8B755B",
    turban: "#EFE6D4",
    turbanBand: "#9A876D",
    beard: "#4A3A2E",
    shoulderScale: 1.05,
    headScale: 0.98,
    beardPath: "M -14 11 Q 4 36 25 13 Q 24 31 5 35 Q -15 33 -20 12 Z",
    turbanStyle: "draped",
    browThickness: 2.8,
  },
  // Bilal: bahu bidang & gagah, kulit cokelat gelap hangat, ikat kepala/sorban ringkas, jubah terakota-cokelat
  bilal: {
    skin: AP6_COLORS.skinDeep,
    skinShade: "#5A3521",
    robe: "#F0E9DA",
    robeShade: "#D9CEB8",
    robeTrim: AP6_COLORS.clay,
    cloak: AP6_COLORS.robeBrown,
    turban: "#EFE6D6",
    turbanBand: AP6_COLORS.clay,
    beard: "#231B16",
    shoulderScale: 1.1,
    headScale: 1.02,
    beardPath: "M -12 13 Q 6 29 24 14 Q 20 26 6 27 Q -10 26 -16 14 Z",
    turbanStyle: "headband",
    browThickness: 3.1,
  },
};

const MudBrickLocal: React.FC<{ x: number; y: number; rot?: number }> = ({
  x,
  y,
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect
      x={0}
      y={0}
      width={56}
      height={24}
      rx={3.5}
      fill={AP6_COLORS.clay}
      stroke={AP6_COLORS.text}
      strokeWidth={2.4}
    />
    <rect x={4} y={3} width={48} height={6} rx={1.5} fill="#CC8459" opacity={0.72} />
    <path d="M 4 19 L 52 19" stroke={AP6_COLORS.clayDark} strokeWidth={2} opacity={0.45} />
    <circle cx={15} cy={14} r={1.8} fill={AP6_COLORS.clayDark} opacity={0.5} />
    <circle cx={36} cy={15} r={1.5} fill={AP6_COLORS.clayDark} opacity={0.45} />
    <circle cx={45} cy={11} r={1.4} fill={AP6_COLORS.sand} opacity={0.55} />
  </g>
);

/**
 * Karakter SVG 2D bersendi organik (non-kaku) dengan:
 * - Anatomi kurva lembut & siluet berbeda tiap tokoh (Ammar / Sahabat / Bilal)
 * - Secondary motion / follow-through pada jubah, ujung sorban, bahu, & kepala
 * - Squash-and-stretch ringan saat berlari & napas dada halus saat diam
 * - Tangan berbentuk dengan ibu jari yang benar-benar menopang bata
 * - Mulut tertutup selama narator berada di luar layar
 */
export const Companion2D: React.FC<Companion2DProps> = ({
  role,
  pose,
  cycleRad = 0,
  blink = 0,
  headTiltDeg = 0,
  dustLevel = 0,
  facing = 1,
  width = 240,
  showGroundShadow = true,
  lookUpProgress = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const eyeClipId = `${uid}-eye-${role}`;
  const cfg = ROLE_CONFIG[role];

  const isRunning = pose === "run-2bricks";
  const isWalking = pose === "walk-1brick";
  const isKneeling = pose === "kneel-calm";
  const isLookingUp = pose === "look-up";

  // Siklus utama & phase lag untuk secondary motion (follow-through 2–4 frame)
  const stride = Math.sin(cycleRad);
  const strideLag = Math.sin(cycleRad - 0.6);
  const strideDouble = Math.sin(cycleRad * 2);
  const breathe = Math.sin(cycleRad * 0.65);

  // Squash & stretch halus saat lari / napas lembut saat berdiri & duduk
  const scaleY = isRunning
    ? 1 + strideDouble * 0.032
    : isWalking
      ? 1 + strideDouble * 0.014
      : 1 + breathe * 0.012;
  const scaleX = 1 / Math.sqrt(scaleY);

  // Gerak vertikal badan
  const bobY = isRunning
    ? -Math.abs(stride) * 14
    : isWalking
      ? -Math.abs(stride) * 5.5
      : breathe * 2.2;

  // Condong torso alami dengan sedikit counter-sway
  const torsoLean = isRunning
    ? 16 + strideLag * 3.5
    : isWalking
      ? 6 + strideLag * 1.8
      : isKneeling
        ? 7 + breathe * 1.6
        : isLookingUp
          ? -4.5 * lookUpProgress + breathe * 1.1
          : breathe * 1.2;

  // Sendi kaki dengan gerak lutut & angkat tumit (tidak kaku seperti tongkat)
  const nearHip = isRunning
    ? stride * 36
    : isWalking
      ? stride * 21
      : 0;
  const nearKnee = isRunning
    ? Math.max(0, -Math.sin(cycleRad + 0.4)) * 52 + 12
    : isWalking
      ? Math.max(0, -Math.sin(cycleRad + 0.35)) * 26 + 4
      : 2;
  const nearAnkle = isRunning
    ? Math.sin(cycleRad + 0.8) * 14
    : isWalking
      ? Math.sin(cycleRad + 0.6) * 8
      : 0;

  const farHip = isRunning
    ? -stride * 36
    : isWalking
      ? -stride * 21
      : 0;
  const farKnee = isRunning
    ? Math.max(0, Math.sin(cycleRad + 0.4)) * 52 + 12
    : isWalking
      ? Math.max(0, Math.sin(cycleRad + 0.35)) * 26 + 4
      : 2;
  const farAnkle = isRunning
    ? -Math.sin(cycleRad + 0.8) * 14
    : isWalking
      ? -Math.sin(cycleRad + 0.6) * 8
      : 0;

  // Ayunan lengan mengikuti bob badan dengan jeda kecil (overshoot lembut)
  const brickBounceY = isRunning ? strideLag * 3.2 : isWalking ? strideLag * 1.4 : 0;
  const nearShoulder = isRunning
    ? -26 + strideLag * 5
    : isWalking
      ? -22 + strideLag * 2.5
      : isKneeling
        ? -20 + breathe * 2
        : isLookingUp
          ? -10 + breathe * 1.5
          : -6 + breathe * 2;
  const nearElbow = isRunning
    ? -60 + strideLag * 4
    : isWalking
      ? -58 + strideLag * 2
      : isKneeling
        ? -56 + breathe * 1.5
        : -24 + breathe * 1.5;

  const farShoulder = isRunning
    ? -42 - strideLag * 4
    : isWalking
      ? -36 - strideLag * 2
      : isKneeling
        ? -16 + breathe * 1.5
        : -4 + breathe * 1.5;
  const farElbow = isRunning
    ? -50
    : isWalking
      ? -46
      : isKneeling
        ? -44
        : -18;

  // Kepala mengikuti torso dengan sedikit jeda & stabilisasi tatapan
  const headAngle = isLookingUp
    ? -15 * lookUpProgress + headTiltDeg + breathe * 1.2
    : isKneeling
      ? 5 + headTiltDeg + breathe * 1.3
      : isRunning
        ? -9 + strideLag * 2.5 + headTiltDeg
        : isWalking
          ? -2 + strideLag * 1.2 + headTiltDeg
          : headTiltDeg + breathe * 1.1;

  // Follow-through kibaran jubah & ujung sorban
  const cloakWave = isRunning
    ? -18 + strideLag * 16
    : isWalking
      ? -4 + strideLag * 7
      : breathe * 4.5;
  const turbanTailWave = isRunning
    ? 22 - strideLag * 11
    : isWalking
      ? 7 - strideLag * 4.5
      : Math.sin(cycleRad * 0.5 - 0.5) * 3;

  const eyeOpenHeight = Math.max(0.8, 3.8 * (1 - blink));
  const browLift = isLookingUp ? -2.2 * lookUpProgress : isRunning ? 1.3 : 0;

  const height = Math.round((width * 320) / 240);
  const bodyOriginY = isKneeling ? 156 : 124 + bobY;
  const shadowScale = isRunning ? 1 - Math.abs(stride) * 0.16 : 1;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 240 320"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <clipPath id={eyeClipId}>
          <ellipse cx={16} cy={-2} rx={5.2} ry={eyeOpenHeight} />
        </clipPath>
      </defs>

      {/* Bayangan sentuh elastis di tanah */}
      {showGroundShadow && (
        <ellipse
          cx={120}
          cy={isKneeling ? 290 : 296}
          rx={(isKneeling ? 72 : isRunning ? 60 : 48) * shadowScale}
          ry={10 * (0.9 + 0.1 * shadowScale)}
          fill={AP6_COLORS.text}
          opacity={(isRunning ? 0.14 : 0.17) * shadowScale}
        />
      )}

      <g transform={`translate(120 0) scale(${facing} 1) translate(-110 0)`}>
        {/* ── Kaki jauh (organik meruncing + angkat pergelangan kaki) ── */}
        {!isKneeling && (
          <g transform={`translate(104 ${bodyOriginY + 78}) rotate(${farHip})`}>
            <path
              d="M -11 -2 Q 0 -6 11 -2 Q 12 22 9 47 Q 0 51 -9 47 Q -12 22 -11 -2 Z"
              fill={cfg.robeShade}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <g transform={`translate(0 44) rotate(${farKnee})`}>
              <path
                d="M -8 -2 Q 0 -5 8 -2 L 7 42 L -7 42 Z"
                fill={cfg.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
              <g transform={`translate(0 40) rotate(${farAnkle})`}>
                <path
                  d="M -8 -1 L 19 1 Q 24 7 18 10 L -10 9 Q -12 4 -8 -1 Z"
                  fill={AP6_COLORS.robeBrown}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                />
              </g>
            </g>
          </g>
        )}

        {/* ── Grup torso dengan squash & stretch dari pangkal panggul ── */}
        <g
          transform={`translate(108 ${bodyOriginY + 86}) scale(${scaleX} ${scaleY}) translate(-108 ${-(bodyOriginY + 86)})`}
        >
          {/* ── Lengan jauh ── */}
          <g transform={`translate(106 ${bodyOriginY + 12}) rotate(${farShoulder})`}>
            <path
              d="M -9 -6 Q 1 -11 11 -6 Q 12 18 9 42 L -8 42 Q -11 18 -9 -6 Z"
              fill={cfg.cloak}
              opacity={0.9}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <g transform={`translate(1 40) rotate(${farElbow})`}>
              <path
                d="M -7 -4 Q 0 -7 8 -4 L 6 36 L -6 36 Z"
                fill={cfg.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              <path
                d="M -6 35 Q 1 32 8 36 Q 9 45 2 46 Q -6 45 -6 35 Z"
                fill={cfg.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2}
              />
            </g>
          </g>

          {/* ── Badan, Jubah & Follow-through ── */}
          <g transform={`translate(108 ${bodyOriginY + 76}) rotate(${torsoLean}) translate(-108 ${-(bodyOriginY + 76)})`}>
            {/* Jubah/Selendang belakang berkibar mengikuti fase tertunda */}
            <path
              d={
                isRunning
                  ? `M 88 ${bodyOriginY - 2} C 60 ${bodyOriginY + 26} ${42 + cloakWave * 0.6} ${bodyOriginY + 70} ${24 + cloakWave} ${bodyOriginY + 114} Q 60 ${bodyOriginY + 104} 94 ${bodyOriginY + 96} Z`
                  : isKneeling
                    ? `M 88 ${bodyOriginY + 2} C 66 ${bodyOriginY + 34} ${60 + cloakWave * 0.3} ${bodyOriginY + 74} ${58 + cloakWave * 0.5} ${bodyOriginY + 108} L 96 ${bodyOriginY + 108} Z`
                    : `M 88 ${bodyOriginY} C 68 ${bodyOriginY + 34} ${64 + cloakWave * 0.35} ${bodyOriginY + 76} ${62 + cloakWave * 0.6} ${bodyOriginY + 114} Q 80 ${bodyOriginY + 109} 96 ${bodyOriginY + 106} Z`
              }
              fill={cfg.cloak}
              stroke={AP6_COLORS.text}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />

            {/* Gamis / Thawb dengan bahu bulat & lipatan kain lembut */}
            <g transform={`translate(108 ${bodyOriginY + 40}) scale(${cfg.shoulderScale} 1) translate(-108 ${-(bodyOriginY + 40)})`}>
              <path
                d={
                  isKneeling
                    ? `M 80 ${bodyOriginY + 2} C 80 ${bodyOriginY - 14} 136 ${bodyOriginY - 14} 136 ${bodyOriginY + 2} Q 141 44 142 ${bodyOriginY + 88} L 74 ${bodyOriginY + 88} Q 76 44 80 ${bodyOriginY + 2} Z`
                    : `M 82 ${bodyOriginY + 1} C 82 ${bodyOriginY - 14} 134 ${bodyOriginY - 14} 134 ${bodyOriginY + 1} Q 138 ${bodyOriginY + 46} 140 ${bodyOriginY + 98} Q 108 ${bodyOriginY + 103} 76 ${bodyOriginY + 98} Q 78 ${bodyOriginY + 46} 82 ${bodyOriginY + 1} Z`
                }
                fill={cfg.robe}
                stroke={AP6_COLORS.text}
                strokeWidth={2.6}
                strokeLinejoin="round"
              />
              {/* Bayangan lembut sisi belakang jubah untuk volume */}
              <path
                d={`M 82 ${bodyOriginY + 4} Q 80 ${bodyOriginY + 50} 77 ${bodyOriginY + 95} L 93 ${bodyOriginY + 95} Q 91 ${bodyOriginY + 50} 92 ${bodyOriginY + 4} Z`}
                fill={cfg.robeShade}
                opacity={0.75}
              />
              {/* Jahitan tengah & sabuk ikat pinggang */}
              <path
                d={`M 108 ${bodyOriginY - 2} L 108 ${bodyOriginY + 88}`}
                stroke={cfg.robeTrim}
                strokeWidth={2.8}
                opacity={0.7}
              />
              <path
                d={`M 79 ${bodyOriginY + 50} Q 108 ${bodyOriginY + 56} 137 ${bodyOriginY + 50} L 137 ${bodyOriginY + 61} Q 108 ${bodyOriginY + 67} 79 ${bodyOriginY + 61} Z`}
                fill={cfg.robeTrim}
                stroke={AP6_COLORS.text}
                strokeWidth={2}
              />
              {/* Lipatan kain dekat lutut */}
              <path
                d={`M 118 ${bodyOriginY + 68} Q 124 ${bodyOriginY + 82} 122 ${bodyOriginY + 92}`}
                fill="none"
                stroke={cfg.robeShade}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>

            {/* ── Kaki dekat (berdiri/jalan/lari) ── */}
            {!isKneeling && (
              <g transform={`translate(114 ${bodyOriginY + 84}) rotate(${nearHip})`}>
                <path
                  d="M -12 -2 Q 0 -6 12 -2 Q 13 21 10 44 Q 0 48 -10 44 Q -13 21 -12 -2 Z"
                  fill={cfg.robe}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                />
                <g transform={`translate(0 41) rotate(${nearKnee})`}>
                  <path
                    d="M -8 -2 Q 0 -5 8 -2 L 7 40 L -7 40 Z"
                    fill={cfg.skin}
                    stroke={AP6_COLORS.text}
                    strokeWidth={2.2}
                  />
                  <g transform={`translate(0 38) rotate(${nearAnkle})`}>
                    <path
                      d="M -9 -1 L 20 1 Q 25 7 18 10 L -10 9 Q -12 4 -9 -1 Z"
                      fill={AP6_COLORS.robeBrown}
                      stroke={AP6_COLORS.text}
                      strokeWidth={2.2}
                    />
                  </g>
                </g>
              </g>
            )}

            {/* ── Leher & Kepala dengan karakteristik wajah unik ── */}
            <g transform={`translate(108 ${bodyOriginY - 8}) rotate(${headAngle})`}>
              {/* Leher */}
              <rect
                x={-10}
                y={-18}
                width={20}
                height={22}
                rx={6}
                fill={cfg.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
              {/* Bayangan lembut di bawah dagu */}
              <ellipse cx={1} cy={-12} rx={9} ry={4} fill={AP6_COLORS.text} opacity={0.14} />

              <g transform={`translate(2 -44) scale(${cfg.headScale})`}>
                <path
                  d="M -24 -4 C -24 -25 24 -26 26 -2 C 27 16 18 28 2 28 C -14 28 -24 14 -24 -4 Z"
                  fill={cfg.skin}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.6}
                />
                {/* Telinga */}
                <circle
                  cx={-22}
                  cy={0}
                  r={5.5}
                  fill={cfg.skinShade}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                />
                {/* Janggut unik per tokoh */}
                <path d={cfg.beardPath} fill={cfg.beard} opacity={0.92} />
                {/* Hidung editorial */}
                <path
                  d="M 19 -1 L 24 7 L 18 9"
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Alis */}
                <path
                  d={`M 9 ${-10 + browLift} Q 16 ${-12.5 + browLift} 22 ${-9 + browLift}`}
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={cfg.browThickness}
                  strokeLinecap="round"
                />
                {/* Mata tenang terpotong clipPath */}
                <g clipPath={`url(#${eyeClipId})`}>
                  <ellipse cx={16} cy={-2} rx={5} ry={3.8} fill="#FFFDF8" />
                  <circle cx={17.5} cy={-2} r={2.3} fill={AP6_COLORS.text} />
                  <circle cx={18.3} cy={-2.8} r={0.8} fill="#FFFDF8" />
                </g>
                <ellipse
                  cx={16}
                  cy={-2}
                  rx={5.2}
                  ry={eyeOpenHeight}
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={1.7}
                />
                {/* Mulut diam (tertutup selama narasi luar layar) */}
                <path
                  d="M 12 15 Q 16 16.5 20 15"
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                  strokeLinecap="round"
                />

                {/* Ujung sorban belakang dengan ayunan follow-through */}
                <g transform={`translate(-22 -10) rotate(${turbanTailWave})`}>
                  <path
                    d={
                      cfg.turbanStyle === "draped"
                        ? "M 0 0 L -14 26 Q -15 38 -3 39 L 5 8 Z"
                        : cfg.turbanStyle === "headband"
                          ? "M 0 0 L -8 18 Q -9 24 -2 24 L 4 4 Z"
                          : "M 0 0 L -10 22 Q -11 32 -2 32 L 4 6 Z"
                    }
                    fill={cfg.turban}
                    stroke={AP6_COLORS.text}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                </g>

                {/* Sorban unik per tokoh */}
                <path
                  d={
                    cfg.turbanStyle === "headband"
                      ? "M -28 -8 C -29 -32 27 -33 29 -8 C 19 -14 -16 -15 -28 -8 Z"
                      : "M -30 -10 C -31 -38 29 -40 31 -10 C 20 -16 -16 -18 -30 -10 Z"
                  }
                  fill={cfg.turban}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -26 -14 Q 2 -28 28 -12"
                  fill="none"
                  stroke={cfg.turbanBand}
                  strokeWidth={cfg.turbanStyle === "headband" ? 6.5 : 5}
                  strokeLinecap="round"
                />
                <path
                  d="M -21 -25 Q 4 -34 22 -22"
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={1.6}
                  opacity={0.38}
                />

                {/* Bintik debu pada sorban Ammar di Masjid Nabawi */}
                {dustLevel > 0.02 && (
                  <g opacity={dustLevel}>
                    <circle cx={-10} cy={-30} r={3.5} fill={AP6_COLORS.clay} opacity={0.65} />
                    <circle cx={4} cy={-33} r={2.8} fill={AP6_COLORS.dust} opacity={0.9} />
                    <circle cx={14} cy={-29} r={3.2} fill={AP6_COLORS.clay} opacity={0.55} />
                    <circle cx={-18} cy={-22} r={2.4} fill={AP6_COLORS.sandDark} opacity={0.8} />
                    <circle cx={0} cy={-27} r={2.2} fill={AP6_COLORS.clayDark} opacity={0.45} />
                  </g>
                )}
              </g>
            </g>

            {/* ── Bata yang dibawa di depan dada dengan bounce lembut ── */}
            {isWalking && (
              <g transform={`translate(128 ${bodyOriginY + 20 + brickBounceY})`}>
                <MudBrickLocal x={0} y={0} rot={-3 + strideLag * 1.5} />
              </g>
            )}

            {isRunning && (
              <g transform={`translate(130 ${bodyOriginY - 2 + brickBounceY})`}>
                <MudBrickLocal x={0} y={20} rot={-5 + strideLag * 2.5} />
                <MudBrickLocal x={5} y={-5} rot={-2 + strideLag * 3} />
              </g>
            )}

            {/* ── Lengan dekat (bahu bulat -> siku berlipat -> telapak & ibu jari) ── */}
            <g transform={`translate(102 ${bodyOriginY + 14}) rotate(${nearShoulder})`}>
              <path
                d="M -10 -6 Q 1 -11 11 -6 Q 12 18 9 42 L -8 42 Q -12 18 -10 -6 Z"
                fill={cfg.robe}
                stroke={AP6_COLORS.text}
                strokeWidth={2.4}
                strokeLinejoin="round"
              />
              {/* Garis lipatan kain di siku */}
              <path
                d="M -5 34 Q 1 38 7 34"
                fill="none"
                stroke={cfg.robeShade}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <g transform={`translate(1 40) rotate(${nearElbow})`}>
                <path
                  d="M -7 -4 Q 0 -7 8 -4 L 7 36 L -6 36 Z"
                  fill={cfg.skin}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                />
                {/* Tangan organik dengan ibu jari mencengkeram/santai */}
                <path
                  d="M -6 34 Q 2 31 9 35 Q 12 42 5 46 Q -3 47 -7 42 Z"
                  fill={cfg.skin}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                />
                <path
                  d="M 4 36 Q 11 33 10 40"
                  fill="none"
                  stroke={AP6_COLORS.text}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>
        </g>

        {/* ── Kaki terlipat rata di atas pasir (pose duduk iftirasy) ── */}
        {isKneeling && (
          <g transform="translate(0 238)">
            <path
              d="M 46 42 L 76 36 Q 84 46 74 49 L 48 49 Z"
              fill={cfg.skinShade}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <path
              d="M 66 8 L 146 8 Q 170 19 164 44 Q 160 51 144 51 L 66 50 Q 50 46 56 23 Z"
              fill={cfg.robe}
              stroke={AP6_COLORS.text}
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
            <path
              d="M 84 30 Q 124 36 152 28"
              fill="none"
              stroke={cfg.robeShade}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
};

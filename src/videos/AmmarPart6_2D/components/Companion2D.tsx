import React, { useId } from "react";
import { AP6_COLORS } from "../theme";

export type CompanionRole = "ammar" | "sahabat" | "bilal";
export type CompanionPose = "walk-1brick" | "run-2bricks" | "kneel-calm" | "stand-dignified" | "look-up";

export interface Companion2DProps {
  role: CompanionRole;
  pose: CompanionPose;
  /** Phase siklus jalan/lari dalam radian */
  cycleRad?: number;
  /** Kedip kelopak mata 0 = terbuka, 1 = tertutup */
  blink?: number;
  /** Sudut anggukan/mendongak kepala tambahan (derajat) */
  headTiltDeg?: number;
  /** Jumlah debu pada sorban (0–1) */
  dustLevel?: number;
  /** Facing: 1 = menghadap kanan, -1 = menghadap kiri */
  facing?: 1 | -1;
  /** Lebar render piksel (proporsional viewBox 220x310) */
  width?: number;
  /** Tampilkan bayangan sentuh di tanah */
  showGroundShadow?: boolean;
  /** Progress transisi kepala menengadah (khusus look-up) */
  lookUpProgress?: number;
}

const ROLE_PALETTE: Record<
  CompanionRole,
  {
    skin: string;
    skinShade: string;
    robe: string;
    robeTrim: string;
    cloak: string;
    turban: string;
    turbanBand: string;
    beard: string;
  }
> = {
  ammar: {
    skin: AP6_COLORS.skinWarm,
    skinShade: "#AD7750",
    robe: AP6_COLORS.robeCream,
    robeTrim: AP6_COLORS.accent,
    cloak: AP6_COLORS.robeSage,
    turban: "#F4EFE2",
    turbanBand: AP6_COLORS.highlight,
    beard: "#3B2D22",
  },
  sahabat: {
    skin: AP6_COLORS.skinLight,
    skinShade: "#BA8E6A",
    robe: AP6_COLORS.robeSand,
    robeTrim: AP6_COLORS.robeBrown,
    cloak: "#8B755B",
    turban: "#ECE3D0",
    turbanBand: "#9A876D",
    beard: "#4A3A2E",
  },
  bilal: {
    skin: AP6_COLORS.skinDeep,
    skinShade: "#5E3924",
    robe: "#EFE8D8",
    robeTrim: AP6_COLORS.clay,
    cloak: AP6_COLORS.robeBrown,
    turban: "#EDE4D3",
    turbanBand: AP6_COLORS.clay,
    beard: "#261E19",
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
      width={54}
      height={24}
      rx={3}
      fill={AP6_COLORS.clay}
      stroke={AP6_COLORS.text}
      strokeWidth={2.4}
    />
    <rect x={4} y={3} width={46} height={6} rx={1.5} fill="#C98055" opacity={0.7} />
    <circle cx={14} cy={15} r={1.8} fill={AP6_COLORS.clayDark} opacity={0.55} />
    <circle cx={34} cy={17} r={1.6} fill={AP6_COLORS.clayDark} opacity={0.45} />
    <circle cx={43} cy={12} r={1.4} fill={AP6_COLORS.sand} opacity={0.5} />
  </g>
);

/**
 * Karakter SVG 2D bersendi sesuai PRD-Animasi-Karakter-SVG.md.
 * - Urutan lapisan belakang-ke-depan: lengan jauh, kaki jauh, kaki dekat, badan, leher, kepala, sorban, lengan dekat.
 * - Sendi (0,0) di pangkal bahu/siku/panggul/lutut/leher.
 * - Mulut tetap tertutup karena narator berada di luar layar (off-screen).
 */
export const Companion2D: React.FC<Companion2DProps> = ({
  role,
  pose,
  cycleRad = 0,
  blink = 0,
  headTiltDeg = 0,
  dustLevel = 0,
  facing = 1,
  width = 230,
  showGroundShadow = true,
  lookUpProgress = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const eyeClipId = `${uid}-eye-${role}`;
  const pal = ROLE_PALETTE[role];

  const isRunning = pose === "run-2bricks";
  const isWalking = pose === "walk-1brick";
  const isKneeling = pose === "kneel-calm";
  const isLookingUp = pose === "look-up";

  // Siklus gerak deterministik
  const stride = Math.sin(cycleRad);
  const bobY = isRunning
    ? -Math.abs(Math.sin(cycleRad)) * 10
    : isWalking
      ? -Math.abs(Math.sin(cycleRad)) * 4
      : Math.sin(cycleRad * 0.5) * 2;

  const torsoLean = isRunning
    ? 14
    : isWalking
      ? 5
      : isKneeling
        ? 8
        : isLookingUp
          ? -4 * lookUpProgress
          : 0;

  // Sendi kaki (derajat relatif terhadap panggul/lutut)
  const nearHip = isRunning
    ? stride * 34
    : isWalking
      ? stride * 20
      : isKneeling
        ? -48
        : 0;
  const nearKnee = isRunning
    ? Math.max(0, -stride) * 44 + 12
    : isWalking
      ? Math.max(0, -stride) * 20 + 4
      : isKneeling
        ? 98
        : 2;

  const farHip = isRunning
    ? -stride * 34
    : isWalking
      ? -stride * 20
      : isKneeling
        ? -38
        : 0;
  const farKnee = isRunning
    ? Math.max(0, stride) * 44 + 12
    : isWalking
      ? Math.max(0, stride) * 20 + 4
      : isKneeling
        ? 92
        : 2;

  // Sendi lengan (membawa bata di bahu/dada atau sikap tenang)
  const nearShoulder = isRunning
    ? -54 + stride * 3
    : isWalking
      ? -44 + stride * 2
      : isKneeling
        ? -24
        : isLookingUp
          ? -10
          : -8;
  const nearElbow = isRunning
    ? -76
    : isWalking
      ? -68
      : isKneeling
        ? -58
        : -26;

  const farShoulder = isRunning
    ? -72 - stride * 4
    : isWalking
      ? -28 - stride * 6
      : isKneeling
        ? -18
        : -4;
  const farElbow = isRunning
    ? -60
    : isWalking
      ? -44
      : isKneeling
        ? -46
        : -18;

  const headAngle = isLookingUp
    ? -14 * lookUpProgress + headTiltDeg
    : isKneeling
      ? 6 + headTiltDeg
      : isRunning
        ? -8 + headTiltDeg
        : headTiltDeg;

  const eyeOpenHeight = Math.max(0.8, 3.8 * (1 - blink));
  const browLift = isLookingUp ? -2.2 * lookUpProgress : isRunning ? 1.2 : 0;

  const height = Math.round((width * 310) / 220);
  const bodyOriginY = isKneeling ? 154 : 122 + bobY;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 220 310"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <clipPath id={eyeClipId}>
          <ellipse cx={16} cy={-2} rx={5.2} ry={eyeOpenHeight} />
        </clipPath>
      </defs>

      {/* Bayangan sentuh di lantai */}
      {showGroundShadow && (
        <ellipse
          cx={110}
          cy={isKneeling ? 281 : 286}
          rx={isKneeling ? 70 : isRunning ? 60 : 48}
          ry={10}
          fill={AP6_COLORS.text}
          opacity={isRunning ? 0.14 : 0.17}
        />
      )}

      <g transform={`translate(110 0) scale(${facing} 1) translate(-110 0)`}>
        {/* ── Kaki jauh (hanya untuk pose berdiri/jalan/lari) ── */}
        {!isKneeling && (
          <g transform={`translate(104 ${bodyOriginY + 78}) rotate(${farHip})`}>
            <path
              d="M -11 0 L 11 0 L 9 46 L -9 46 Z"
              fill={pal.robeTrim}
              opacity={0.75}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
            />
            <g transform={`translate(0 44) rotate(${farKnee})`}>
              <path
                d="M -8 0 L 8 0 L 7 44 L -7 44 Z"
                fill={pal.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
              <path
                d="M -8 40 L 18 42 Q 21 48 16 50 L -9 49 Z"
                fill={AP6_COLORS.robeBrown}
                stroke={AP6_COLORS.text}
                strokeWidth={2}
              />
            </g>
          </g>
        )}

        {/* ── Lengan jauh ── */}
        <g transform={`translate(106 ${bodyOriginY + 12}) rotate(${isRunning ? -46 + stride * 3 : isWalking ? -40 + stride * 2 : farShoulder})`}>
          <path
            d="M -8 -6 L 10 -6 L 8 42 L -7 42 Z"
            fill={pal.cloak}
            opacity={0.86}
            stroke={AP6_COLORS.text}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <g transform={`translate(1 40) rotate(${isRunning ? -48 : isWalking ? -44 : farElbow})`}>
            <path
              d="M -7 -4 L 7 -4 L 6 38 L -6 38 Z"
              fill={pal.skinShade}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={40} r={6.5} fill={pal.skinShade} stroke={AP6_COLORS.text} strokeWidth={2} />
          </g>
        </g>

        {/* ── Badan & Jubah (mengikuti condong torso) ── */}
        <g transform={`translate(108 ${bodyOriginY + 76}) rotate(${torsoLean}) translate(-108 ${-(bodyOriginY + 76)})`}>
          {/* Selendang/jubah belakang yang sedikit berkibar saat lari */}
          <path
            d={
              isRunning
                ? `M 88 ${bodyOriginY - 2} Q 42 ${bodyOriginY + 46} ${36 + Math.sin(cycleRad) * 6} ${bodyOriginY + 112} L 92 ${bodyOriginY + 98} Z`
                : isKneeling
                  ? `M 88 ${bodyOriginY + 2} Q 62 ${bodyOriginY + 48} 60 ${bodyOriginY + 106} L 94 ${bodyOriginY + 106} Z`
                  : `M 88 ${bodyOriginY} Q 68 ${bodyOriginY + 52} 68 ${bodyOriginY + 112} L 96 ${bodyOriginY + 106} Z`
            }
            fill={pal.cloak}
            stroke={AP6_COLORS.text}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />

          {/* Gamis / Thawb utama */}
          <path
            d={
              isKneeling
                ? `M 82 ${bodyOriginY + 2} C 82 ${bodyOriginY - 12} 134 ${bodyOriginY - 12} 134 ${bodyOriginY + 2} L 140 ${bodyOriginY + 88} L 76 ${bodyOriginY + 88} Z`
                : `M 84 ${bodyOriginY} C 84 ${bodyOriginY - 12} 132 ${bodyOriginY - 12} 132 ${bodyOriginY} L 138 ${bodyOriginY + 96} L 78 ${bodyOriginY + 96} Z`
            }
            fill={pal.robe}
            stroke={AP6_COLORS.text}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />

          {/* Lipatan & garis hias jubah */}
          <path
            d={`M 106 ${bodyOriginY - 2} L 106 ${bodyOriginY + 88}`}
            stroke={pal.robeTrim}
            strokeWidth={3}
            opacity={0.75}
          />
          <rect
            x={81}
            y={bodyOriginY + 50}
            width={54}
            height={11}
            rx={3}
            fill={pal.robeTrim}
            stroke={AP6_COLORS.text}
            strokeWidth={2}
          />

          {/* ── Kaki dekat (khusus berdiri/jalan/lari) ── */}
          {!isKneeling && (
            <g transform={`translate(114 ${bodyOriginY + 84}) rotate(${nearHip})`}>
              <path
                d="M -12 0 L 12 0 L 10 42 L -10 42 Z"
                fill={pal.robe}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
              <g transform={`translate(0 40) rotate(${nearKnee})`}>
                <path
                  d="M -8 0 L 8 0 L 7 40 L -7 40 Z"
                  fill={pal.skin}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.2}
                />
                <path
                  d="M -8 36 L 20 38 Q 23 44 18 46 L -10 45 Z"
                  fill={AP6_COLORS.robeBrown}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2.2}
                />
              </g>
            </g>
          )}

          {/* ── Leher & Kepala (titik putar pangkal leher) ── */}
          <g transform={`translate(108 ${bodyOriginY - 8}) rotate(${headAngle})`}>
            {/* Leher */}
            <rect
              x={-10}
              y={-18}
              width={20}
              height={22}
              rx={6}
              fill={pal.skinShade}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
            />

            {/* Kepala tampak tiga perempat ke kanan */}
            <g transform="translate(2 -44)">
              <path
                d="M -24 -4 C -24 -24 24 -26 26 -2 C 27 16 18 28 2 28 C -14 28 -24 14 -24 -4 Z"
                fill={pal.skin}
                stroke={AP6_COLORS.text}
                strokeWidth={2.6}
              />
              {/* Telinga */}
              <circle
                cx={-22}
                cy={0}
                r={5.5}
                fill={pal.skinShade}
                stroke={AP6_COLORS.text}
                strokeWidth={2}
              />
              {/* Janggut rapi */}
              <path
                d="M -10 14 Q 6 33 23 15 Q 20 28 4 30 Q -12 29 -18 14 Z"
                fill={pal.beard}
                opacity={0.9}
              />
              {/* Hidung editorial sederhana */}
              <path
                d="M 19 -1 L 24 7 L 18 9"
                fill="none"
                stroke={AP6_COLORS.text}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Alis tenang */}
              <path
                d={`M 9 ${-10 + browLift} Q 16 ${-12.5 + browLift} 22 ${-9 + browLift}`}
                fill="none"
                stroke={AP6_COLORS.text}
                strokeWidth={2.5}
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

              {/* Ujung sorban belakang menjuntai rapi di bawah telinga */}
              <path
                d="M -22 -10 L -31 12 Q -33 22 -24 23 L -19 4 Z"
                fill={pal.turban}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />

              {/* Sorban / Imamah berlapis */}
              <path
                d="M -29 -10 C -30 -36 28 -38 30 -10 C 20 -16 -16 -18 -29 -10 Z"
                fill={pal.turban}
                stroke={AP6_COLORS.text}
                strokeWidth={2.6}
                strokeLinejoin="round"
              />
              <path
                d="M -26 -14 Q 2 -28 28 -12"
                fill="none"
                stroke={pal.turbanBand}
                strokeWidth={5.5}
                strokeLinecap="round"
              />
              <path
                d="M -22 -24 Q 4 -34 22 -22"
                fill="none"
                stroke={AP6_COLORS.text}
                strokeWidth={1.6}
                opacity={0.4}
              />

              {/* Bintik debu tanah pada sorban Ammar di Masjid Nabawi */}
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

          {/* ── Bata yang dibawa di depan dada, jauh dari wajah agar siluet jelas ── */}
          {isWalking && (
            <g transform={`translate(128 ${bodyOriginY + 18})`}>
              <MudBrickLocal x={0} y={0} rot={-3} />
            </g>
          )}

          {isRunning && (
            <g transform={`translate(130 ${bodyOriginY - 2})`}>
              <MudBrickLocal x={0} y={20} rot={-5} />
              <MudBrickLocal x={5} y={-5} rot={-2} />
            </g>
          )}

          {/* ── Lengan dekat (sendi bahu -> siku -> tangan) ── */}
          <g transform={`translate(102 ${bodyOriginY + 14}) rotate(${isRunning ? -28 + stride * 3 : isWalking ? -24 + stride * 2 : nearShoulder})`}>
            <path
              d="M -9 -6 L 10 -6 L 9 42 L -8 42 Z"
              fill={pal.robe}
              stroke={AP6_COLORS.text}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <g transform={`translate(1 40) rotate(${isRunning ? -58 : isWalking ? -56 : nearElbow})`}>
              <path
                d="M -7 -4 L 8 -4 L 7 38 L -6 38 Z"
                fill={pal.skin}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              {/* Tangan menopang bata / tenang */}
              <circle
                cx={0}
                cy={40}
                r={7}
                fill={pal.skin}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
            </g>
          </g>
        </g>

        {/* ── Kaki terlipat rata di atas pasir khusus pose duduk tenang (iftirasy) ── */}
        {isKneeling && (
          <g transform="translate(0 232)">
            {/* Telapak kaki belakang rata di tanah */}
            <path
              d="M 48 40 L 76 34 Q 84 44 74 47 L 50 47 Z"
              fill={pal.skinShade}
              stroke={AP6_COLORS.text}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Kain betis/lutut terlipat */}
            <path
              d="M 68 8 L 144 8 Q 168 18 162 42 Q 158 49 144 49 L 68 48 Q 52 44 58 22 Z"
              fill={pal.robe}
              stroke={AP6_COLORS.text}
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
            {/* Garis lipatan kain */}
            <path
              d="M 88 28 Q 124 34 150 26"
              fill="none"
              stroke={pal.robeTrim}
              strokeWidth={2.5}
              opacity={0.55}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
};

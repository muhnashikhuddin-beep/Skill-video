import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BannerProp, DesertHorizon } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

interface WarriorSpec {
  id: string;
  baseX: number;
  baseY: number;
  scale: number;
  phase: number;
}

/** 5 prajurit Muslim (kiri -> kanan) — melambangkan rasio 1 */
const MUSLIM_WARRIORS: WarriorSpec[] = [
  { id: "m1", baseX: 255, baseY: 368, scale: 0.96, phase: 0.2 },
  { id: "m2", baseX: 195, baseY: 342, scale: 0.88, phase: 1.4 },
  { id: "m3", baseX: 185, baseY: 396, scale: 1.0, phase: 2.3 },
  { id: "m4", baseX: 122, baseY: 358, scale: 0.9, phase: 0.8 },
  { id: "m5", baseX: 110, baseY: 416, scale: 1.03, phase: 3.1 },
];

/** 15 prajurit Quraisy dalam 3 barisan rapat (kanan -> kiri) — tepat 3× jumlah Muslim */
const QURAISY_WARRIORS: WarriorSpec[] = [
  // Barisan 1 (depan - 5 orang)
  { id: "q1", baseX: 590, baseY: 336, scale: 0.84, phase: 0.1 },
  { id: "q2", baseX: 565, baseY: 364, scale: 0.92, phase: 1.2 },
  { id: "q3", baseX: 582, baseY: 392, scale: 0.98, phase: 2.5 },
  { id: "q4", baseX: 558, baseY: 420, scale: 1.04, phase: 0.6 },
  { id: "q5", baseX: 605, baseY: 444, scale: 1.08, phase: 1.9 },
  // Barisan 2 (tengah - 5 orang)
  { id: "q6", baseX: 678, baseY: 330, scale: 0.82, phase: 2.1 },
  { id: "q7", baseX: 656, baseY: 358, scale: 0.9, phase: 0.4 },
  { id: "q8", baseX: 672, baseY: 386, scale: 0.96, phase: 1.7 },
  { id: "q9", baseX: 650, baseY: 414, scale: 1.02, phase: 3.0 },
  { id: "q10", baseX: 696, baseY: 438, scale: 1.06, phase: 1.0 },
  // Barisan 3 (belakang - 5 orang)
  { id: "q11", baseX: 766, baseY: 326, scale: 0.8, phase: 0.9 },
  { id: "q12", baseX: 748, baseY: 352, scale: 0.88, phase: 2.2 },
  { id: "q13", baseX: 762, baseY: 380, scale: 0.94, phase: 3.4 },
  { id: "q14", baseX: 742, baseY: 408, scale: 1.0, phase: 0.3 },
  { id: "q15", baseX: 786, baseY: 432, scale: 1.04, phase: 1.6 },
];

/** Siluet prajurit SVG dinamis (berlari/menyerang dengan tombak, perisai & jubah berkibar) */
const WarriorSilhouette: React.FC<{
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  color: string;
  trim: string;
  cycle: number;
  stagger?: number;
}> = ({ x, y, scale, facing, color, trim, cycle, stagger = 0 }) => {
  const stride = Math.sin(cycle);
  const bob = -Math.abs(stride) * 5;
  const lean = facing * (12 - stagger * 22);
  const spearTilt = -24 + Math.sin(cycle * 0.9) * 5 + stagger * 34;

  return (
    <g
      transform={`translate(${x} ${y + bob}) scale(${scale * facing} ${scale})`}
    >
      {/* Bayangan sentuh di pasir */}
      <ellipse cx={0} cy={2} rx={16} ry={4.5} fill={AP6_COLORS.text} opacity={0.16} />

      <g transform={`rotate(${lean * facing})`}>
        {/* Kaki belakang */}
        <line
          x1={-2}
          y1={-22}
          x2={-10 - stride * 10}
          y2={-2}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        {/* Kaki depan */}
        <line
          x1={2}
          y1={-22}
          x2={10 + stride * 10}
          y2={-2}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        {/* Jubah berkibar */}
        <path
          d={`M -6 -48 Q ${-20 + stride * 4} -32 ${-22 + stride * 6} -16 L -4 -20 Z`}
          fill={color}
          opacity={0.78}
        />
        {/* Badan */}
        <path
          d="M -9 -50 C -9 -56 9 -56 9 -50 L 12 -18 L -11 -18 Z"
          fill={color}
        />
        {/* Sabuk/aksen */}
        <rect x={-10} y={-33} width={20} height={4} rx={1.5} fill={trim} opacity={0.9} />
        {/* Kepala + sorban/helm */}
        <circle cx={1} cy={-62} r={8.5} fill={color} />
        <path
          d="M -7 -64 Q 1 -71 9 -64"
          fill="none"
          stroke={trim}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Tombak terhunus ke depan */}
        <g transform={`translate(4 -42) rotate(${spearTilt})`}>
          <line
            x1={-16}
            y1={8}
            x2={38}
            y2={-6}
            stroke={AP6_COLORS.text}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <polygon points="36,-9 48,-9 39,-2" fill={trim} />
        </g>
        {/* Perisai bundar di depan */}
        <ellipse
          cx={12}
          cy={-36}
          rx={7.5}
          ry={12}
          fill={trim}
          stroke={AP6_COLORS.text}
          strokeWidth={1.8}
        />
      </g>
    </g>
  );
};

/**
 * Scene 04 — Perang Badar 2 H & Tumbangnya Abu Jahal (40.00 -> 50.80s, 324 frames).
 * Dua pasukan saling menyerang: 5 siluet Muslim (±313) vs 15 siluet Quraisy (±1.000 — 3× lipat!).
 */
export const Scene04Badar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  // Fase pertempuran:
  // 0 -> 130f (40.00 -> 44.33s): dua pasukan berlari saling mendekat
  const chargeProgress = interpolate(frame, [0, 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  // 130 -> 210f (44.33 -> 47.00s): benturan di tengah & dorongan kemenangan Muslim
  const clashBurst = interpolate(frame, [118, 155, 200], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const victoryGlow = spring({
    frame: frame - 128,
    fps,
    config: AP6_MOTION.springCalm,
  });

  // 210 -> 295f (47.00 -> 49.83s): panji Quraisy (Abu Jahal) tumbang & barisan Quraisy mundur
  const fallProgress = interpolate(frame, [205, 286], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });
  const quraisyRecoil = interpolate(frame, [145, 285], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const abuJahalCard = spring({
    frame: frame - 188,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const muslimShiftX = chargeProgress * 102 + victoryGlow * 28;
  const quraisyShiftX = -chargeProgress * 108 + quraisyRecoil * 74;

  // Guncangan kamera amat ringan saat momen benturan
  const shakeX = clashBurst > 0.1 ? Math.sin(frame * 2.8) * clashBurst * 5 : 0;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.badar.number}
      sceneLabel={AP6_SCENES.badar.label}
      sceneStartFrame={AP6_SCENES.badar.from}
      sceneDurationInFrames={AP6_SCENES.badar.durationInFrames}
      align="space-between"
    >
      {/* Header & timeline 1 H -> 2 H */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: headerSpring,
          transform: `translateY(${(1 - headerSpring) * 14}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: AP6_COLORS.surfaceMuted,
              border: `1.5px solid ${AP6_COLORS.borderStrong}`,
              fontSize: 22,
              fontWeight: 600,
              color: AP6_COLORS.textSecondary,
            }}
          >
            1 H · Madinah
          </span>
          <span style={{ color: AP6_COLORS.highlightText, fontSize: 26, fontWeight: 700 }}>
            →
          </span>
          <span
            style={{
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: AP6_COLORS.accent,
              fontSize: 22,
              fontWeight: 700,
              color: "#FFFDF8",
            }}
          >
            2 H · Lembah Badar
          </span>
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: AP6_FONT_SIZES.title,
            fontWeight: 700,
            lineHeight: 1.12,
            color: AP6_COLORS.text,
          }}
        >
          Perang Badar <span style={{ color: AP6_COLORS.danger }}>Berkecamuk</span>
        </h2>
      </div>

      {/* Arena 2 kelompok saling menyerang dengan rasio 1 : 3 */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 555,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #EFE5D3 0%, #EEDFB8 56%, #DECAA1 100%)",
          marginTop: 14,
          transform: `translateX(${shakeX}px)`,
        }}
      >
        {/* Bar perbandingan jumlah pasukan 1 vs 3 di bagian atas medan */}
        <div
          style={{
            position: "absolute",
            top: 20,
            left: 24,
            right: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 18,
            zIndex: 10,
          }}
        >
          {/* Kiri: Muslim (±313) */}
          <div
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "rgba(253, 252, 249, 0.92)",
              border: `1.5px solid ${AP6_COLORS.accent}`,
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: AP6_COLORS.accent }}>
                MUSLIM
              </span>
              <span style={{ fontSize: 20, fontWeight: 600, color: AP6_COLORS.textSecondary }}>
                ±313
              </span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <div
                style={{
                  width: 58,
                  height: 9,
                  borderRadius: 4,
                  backgroundColor: AP6_COLORS.accent,
                }}
              />
            </div>
          </div>

          <span
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 28,
              fontWeight: 700,
              color: AP6_COLORS.textSecondary,
            }}
          >
            1 : 3
          </span>

          {/* Kanan: Quraisy (±1.000 — 3× lipat) */}
          <div
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "rgba(253, 252, 249, 0.92)",
              border: `1.5px solid ${AP6_COLORS.danger}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 6,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: AP6_COLORS.danger }}>
                3× lipat · ±1.000
              </span>
              <span style={{ fontSize: 22, fontWeight: 800, color: AP6_COLORS.danger }}>
                QURAISY
              </span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[0, 1, 2].map((b) => (
                <div
                  key={b}
                  style={{
                    width: 58,
                    height: 9,
                    borderRadius: 4,
                    backgroundColor: AP6_COLORS.danger,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Latar bukit Badar & debu pertempuran */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <DesertHorizon scrollX={frame * 0.55} height={240} />
        </div>

        <svg
          width={920}
          height={555}
          viewBox="0 0 920 555"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Sinar fajar kemenangan di belakang Muslim */}
          <circle
            cx={185}
            cy={215}
            r={160}
            fill="#F6E1A8"
            opacity={0.18 + victoryGlow * 0.42}
          />

          {/* Garis angin & debu medan tempur */}
          {[195, 255, 310].map((y, idx) => {
            const xOff = (frame * (3 + idx * 0.8)) % 920;
            return (
              <line
                key={y}
                x1={xOff - 100}
                y1={y}
                x2={xOff + 85}
                y2={y}
                stroke={AP6_COLORS.sandDark}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.38}
              />
            );
          })}

          {/* Kepulan debu di kaki pasukan Muslim */}
          {[130, 195, 240].map((dx, i) => (
            <circle
              key={`md-${i}`}
              cx={dx + muslimShiftX - 42 - ((frame * 2 + i * 19) % 45)}
              cy={410 - (i % 2) * 24 - ((frame + i * 11) % 24)}
              r={12 + ((frame + i * 9) % 18)}
              fill={AP6_COLORS.dust}
              opacity={0.35 + (1 - chargeProgress) * 0.2}
            />
          ))}

          {/* Kepulan debu lebih tebal di belakang 3 barisan Quraisy */}
          {[620, 690, 760, 815, 725].map((dx, i) => (
            <circle
              key={`qd-${i}`}
              cx={dx + quraisyShiftX + 35 + ((frame * 2.2 + i * 17) % 50)}
              cy={425 - (i % 3) * 26 - ((frame + i * 13) % 26)}
              r={16 + ((frame + i * 11) % 24)}
              fill={AP6_COLORS.sandDark}
              opacity={0.36}
            />
          ))}

          {/* Pasukan Muslim (5 prajurit) bergerak maju dari kiri */}
          {MUSLIM_WARRIORS.map((w) => (
            <WarriorSilhouette
              key={w.id}
              x={w.baseX + muslimShiftX}
              y={w.baseY}
              scale={w.scale}
              facing={1}
              color={AP6_COLORS.accent}
              trim={AP6_COLORS.highlight}
              cycle={frame * 0.28 + w.phase}
            />
          ))}

          {/* Pasukan Quraisy (15 prajurit — 3× lipat!) bergerak dari kanan */}
          {QURAISY_WARRIORS.map((w) => (
            <WarriorSilhouette
              key={w.id}
              x={w.baseX + quraisyShiftX}
              y={w.baseY}
              scale={w.scale}
              facing={-1}
              color={AP6_COLORS.danger}
              trim={AP6_COLORS.sand}
              cycle={frame * 0.3 + w.phase}
              stagger={quraisyRecoil * 0.85}
            />
          ))}

          {/* Efek kilat benturan editorial di titik temu kedua kelompok */}
          {clashBurst > 0.04 && (
            <g transform="translate(432 340)" opacity={clashBurst * 0.9}>
              <circle
                cx={0}
                cy={0}
                r={26 + (1 - clashBurst) * 65}
                fill="none"
                stroke={AP6_COLORS.highlight}
                strokeWidth={5}
              />
              {[-60, -25, 15, 55, 120, 160, 200, 240].map((ang, i) => {
                const rad = (ang * Math.PI) / 180;
                const r1 = 18 + (1 - clashBurst) * 20;
                const r2 = r1 + 28 * clashBurst;
                return (
                  <line
                    key={i}
                    x1={Math.cos(rad) * r1}
                    y1={Math.sin(rad) * r1}
                    x2={Math.cos(rad) * r2}
                    y2={Math.sin(rad) * r2}
                    stroke={i % 2 === 0 ? AP6_COLORS.highlight : AP6_COLORS.text}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}
        </svg>

        {/* Panji Muslim (kiri, tegak mengikuti pasukan) */}
        <div
          style={{
            position: "absolute",
            left: 34 + muslimShiftX * 0.65,
            bottom: 122,
          }}
        >
          <BannerProp
            color={AP6_COLORS.accent}
            accentColor={AP6_COLORS.highlight}
            tiltDeg={8}
            wavePhase={frame * 0.2}
            label="BADAR"
            height={215}
          />
        </div>

        {/* Panji Quraisy (kanan, miring lalu tumbang di pasir saat Abu Jahal jatuh) */}
        <div
          style={{
            position: "absolute",
            left: 600 + quraisyShiftX * 0.55,
            bottom: 118,
          }}
        >
          <BannerProp
            color={AP6_COLORS.danger}
            accentColor={AP6_COLORS.sand}
            tiltDeg={interpolate(fallProgress, [0, 1], [-8, -80])}
            wavePhase={frame * 0.22 * (1 - fallProgress * 0.85)}
            label="QURAISY"
            height={215}
          />
        </div>
      </div>

      {/* Kartu status Abu Jahal */}
      <div
        style={{
          marginTop: 18,
          padding: "20px 28px",
          borderRadius: 18,
          backgroundColor: AP6_COLORS.dangerSoft,
          border: `2px solid ${AP6_COLORS.danger}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: abuJahalCard,
          transform: `translateY(${(1 - abuJahalCard) * 16}px)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              color: AP6_COLORS.danger,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Penyiksa Keluarga Yasir
          </span>
          <span
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 38,
              fontWeight: 700,
              color: AP6_COLORS.text,
            }}
          >
            Abu Jahal Akhirnya Tumbang
          </span>
        </div>

        <svg width={52} height={52} viewBox="0 0 52 52">
          <circle cx={26} cy={26} r={23} fill={AP6_COLORS.danger} />
          <path
            d="M 17 17 L 35 35 M 35 17 L 17 35"
            stroke="#FFFDF8"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </svg>
      </div>
    </SceneFrame>
  );
};

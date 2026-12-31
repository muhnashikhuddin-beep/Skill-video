import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanonicalCharacter } from "../components/CanonicalCharacter";
import { BannerProp, DesertHorizon } from "../components/EditorialProps";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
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
  { id: "m1", baseX: 255, baseY: 940, scale: 1.12, phase: 0.2 },
  { id: "m2", baseX: 185, baseY: 902, scale: 1.02, phase: 1.4 },
  { id: "m3", baseX: 175, baseY: 982, scale: 1.18, phase: 2.3 },
  { id: "m4", baseX: 105, baseY: 928, scale: 1.05, phase: 0.8 },
  { id: "m5", baseX: 92, baseY: 1018, scale: 1.22, phase: 3.1 },
];

/** 15 prajurit Quraisy dalam 3 barisan rapat (kanan -> kiri) — tepat 3× jumlah Muslim */
const QURAISY_WARRIORS: WarriorSpec[] = [
  // Barisan 1 (depan - 5 orang)
  { id: "q1", baseX: 660, baseY: 892, scale: 0.98, phase: 0.1 },
  { id: "q2", baseX: 632, baseY: 932, scale: 1.08, phase: 1.2 },
  { id: "q3", baseX: 650, baseY: 974, scale: 1.16, phase: 2.5 },
  { id: "q4", baseX: 625, baseY: 1018, scale: 1.22, phase: 0.6 },
  { id: "q5", baseX: 678, baseY: 1058, scale: 1.26, phase: 1.9 },
  // Barisan 2 (tengah - 5 orang)
  { id: "q6", baseX: 765, baseY: 886, scale: 0.96, phase: 2.1 },
  { id: "q7", baseX: 740, baseY: 926, scale: 1.05, phase: 0.4 },
  { id: "q8", baseX: 758, baseY: 968, scale: 1.12, phase: 1.7 },
  { id: "q9", baseX: 734, baseY: 1010, scale: 1.18, phase: 3.0 },
  { id: "q10", baseX: 786, baseY: 1052, scale: 1.24, phase: 1.0 },
  // Barisan 3 (belakang - 5 orang)
  { id: "q11", baseX: 872, baseY: 882, scale: 0.94, phase: 0.9 },
  { id: "q12", baseX: 850, baseY: 920, scale: 1.02, phase: 2.2 },
  { id: "q13", baseX: 868, baseY: 960, scale: 1.09, phase: 3.4 },
  { id: "q14", baseX: 844, baseY: 1002, scale: 1.15, phase: 0.3 },
  { id: "q15", baseX: 896, baseY: 1044, scale: 1.2, phase: 1.6 },
];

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
  const bob = -Math.abs(stride) * 5.5;
  const lean = facing * (12 - stagger * 22);
  const spearTilt = -24 + Math.sin(cycle * 0.9) * 5 + stagger * 34;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
      <ellipse cx={0} cy={2} rx={16} ry={4.5} fill={AP6_COLORS.text} opacity={0.18} />
      {[-1,1].map(k=>{
        const lift=Math.max(0,k*Math.sin(cycle))*8;
        const footX=k*11*Math.cos(cycle);
        const footY=-2-lift;
        const kneeX=footX*.5+3+lift*.6;
        const kneeY=(-22+bob+footY)*.5;
        return <path key={k} d={`M ${2*k} ${-22+bob} L ${kneeX} ${kneeY} L ${footX} ${footY} h 4`}
          fill="none" stroke={color} strokeWidth={5.2} strokeLinecap="round" strokeLinejoin="round"/>;
      })}
      <g transform={`translate(0 ${bob}) rotate(${lean*facing} 0 -22)`}>
        <path d={`M -6 -48 Q ${-20 + stride * 4} -32 ${-22 + stride * 6} -16 L -4 -20 Z`} fill={color} opacity={0.78} />
        <path d="M -9 -50 C -9 -56 9 -56 9 -50 L 12 -18 L -11 -18 Z" fill={color} />
        <rect x={-10} y={-33} width={20} height={4} rx={1.5} fill={trim} opacity={0.9} />
        <circle cx={1} cy={-62} r={8.5} fill={color} />
        <path d="M -7 -64 Q 1 -71 9 -64" fill="none" stroke={trim} strokeWidth={3.2} strokeLinecap="round" />
        <g transform={`translate(4 -42) rotate(${spearTilt})`}>
          <line x1={-16} y1={8} x2={38} y2={-6} stroke={AP6_COLORS.text} strokeWidth={2.6} strokeLinecap="round" />
          <polygon points="36,-9 48,-9 39,-2" fill={trim} />
        </g>
        <ellipse cx={12} cy={-36} rx={7.5} ry={12} fill={trim} stroke={AP6_COLORS.text} strokeWidth={1.8} />
      </g>
    </g>
  );
};

/**
 * Scene 04 — Perang Badar Full Layar (40.00 -> 50.80s, 324 frames).
 * 2 kelompok saling menyerang: 5 Muslim (±313) vs 15 Quraisy (±1.000 — 3× lipat)
 * + karakter kanonis abu-jahal.svg di barisan Quraisy yang akhirnya tumbang.
 */
export const Scene04Badar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  const chargeProgress = interpolate(frame, [0, 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });
  const clashBurst = interpolate(frame, [118, 155, 200], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const victoryGlow = spring({
    frame: frame - 128,
    fps,
    config: AP6_MOTION.springCalm,
  });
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

  const muslimShiftX = chargeProgress * 120 + victoryGlow * 32;
  const quraisyShiftX = -chargeProgress * 118 + quraisyRecoil * 82;
  const shakeX = clashBurst > 0.1 ? Math.sin(frame * 2.8) * clashBurst * 5 : 0;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #EDE0C8 0%, #F1DFB5 48%, #DEC79A 48.2%, #D4B785 100%)",
        overflow: "hidden",
        opacity: fadeIn,
        transform: `translateX(${shakeX}px)`,
      }}
    >
      {/* Horizon bukit pasir full-bleed */}
      <div style={{ position: "absolute", top: 690, left: 0, right: 0 }}>
        <DesertHorizon scrollX={frame * 0.55} height={310} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 995,
          bottom: 0,
          backgroundColor: "#D8C194",
        }}
      />

      {/* Header & timeline */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.badar.number}
        sceneLabel={AP6_SCENES.badar.label}
        sceneStartFrame={AP6_SCENES.badar.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 14}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                backgroundColor: "rgba(253, 252, 249, 0.85)",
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
            Perang Badar{" "}
            <span style={{ color: AP6_COLORS.danger }}>Berkecamuk</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Bar perbandingan rasio 1 : 3 */}
      <div
        style={{
          position: "absolute",
          top: 465,
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 12,
        }}
      >
        <div
          style={{
            padding: "12px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(253, 252, 249, 0.94)",
            border: `2px solid ${AP6_COLORS.accent}`,
            display: "flex",
            flexDirection: "column",
            gap: 7,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: AP6_COLORS.accent }}>MUSLIM</span>
            <span style={{ fontSize: 21, fontWeight: 600, color: AP6_COLORS.textSecondary }}>±313</span>
          </div>
          <div style={{ width: 62, height: 10, borderRadius: 4, backgroundColor: AP6_COLORS.accent }} />
        </div>

        <span style={{ fontFamily: AP6_FONTS.serif, fontSize: 34, fontWeight: 700, color: AP6_COLORS.text }}>
          1 : 3
        </span>

        <div
          style={{
            padding: "12px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(253, 252, 249, 0.94)",
            border: `2px solid ${AP6_COLORS.danger}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 7,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 21, fontWeight: 700, color: AP6_COLORS.danger }}>3× lipat · ±1.000</span>
            <span style={{ fontSize: 23, fontWeight: 800, color: AP6_COLORS.danger }}>QURAISY</span>
          </div>
          <div style={{ display: "flex", gap: 7 }}>
            {[0, 1, 2].map((b) => (
              <div key={b} style={{ width: 62, height: 10, borderRadius: 4, backgroundColor: AP6_COLORS.danger }} />
            ))}
          </div>
        </div>
      </div>

      {/* Arena 2 kelompok saling menyerang + debu + benturan */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <circle cx={210} cy={740} r={220} fill="#F7E3AC" opacity={0.2 + victoryGlow * 0.48} />

        {[690, 770, 850].map((y, idx) => {
          const xOff = (frame * (3 + idx * 0.8)) % 1080;
          return (
            <line
              key={y}
              x1={xOff - 100}
              y1={y}
              x2={xOff + 95}
              y2={y}
              stroke={AP6_COLORS.sandDark}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.42}
            />
          );
        })}

        {/* Debu kaki pasukan Muslim & Quraisy */}
        {[120, 200, 260].map((dx, i) => (
          <circle
            key={`md-${i}`}
            cx={dx + muslimShiftX - 48 - ((frame * 2 + i * 21) % 52)}
            cy={1000 - (i % 2) * 32 - ((frame + i * 11) % 28)}
            r={16 + ((frame + i * 9) % 22)}
            fill={AP6_COLORS.dust}
            opacity={0.4}
          />
        ))}
        {[720, 800, 875, 930, 835].map((dx, i) => (
          <circle
            key={`qd-${i}`}
            cx={dx + quraisyShiftX + 38 + ((frame * 2.2 + i * 19) % 56)}
            cy={1025 - (i % 3) * 34 - ((frame + i * 13) % 30)}
            r={20 + ((frame + i * 11) % 28)}
            fill={AP6_COLORS.sandDark}
            opacity={0.4}
          />
        ))}

        {/* 5 Prajurit Muslim */}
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

        {/* 15 Prajurit Quraisy (3× lipat!) */}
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

        {clashBurst > 0.04 && (
          <g transform="translate(490 920)" opacity={clashBurst * 0.92}>
            <circle cx={0} cy={0} r={34 + (1 - clashBurst) * 85} fill="none" stroke={AP6_COLORS.highlight} strokeWidth={6} />
            {[-60, -25, 15, 55, 120, 160, 200, 240].map((ang, i) => {
              const rad = (ang * Math.PI) / 180;
              const r1 = 22 + (1 - clashBurst) * 26;
              const r2 = r1 + 36 * clashBurst;
              return (
                <line
                  key={i}
                  x1={Math.cos(rad) * r1}
                  y1={Math.sin(rad) * r1}
                  x2={Math.cos(rad) * r2}
                  y2={Math.sin(rad) * r2}
                  stroke={i % 2 === 0 ? AP6_COLORS.highlight : AP6_COLORS.text}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* Panji Muslim (kiri) */}
      <div style={{ position: "absolute", left: 26 + muslimShiftX * 0.6, top: 735 }}>
        <BannerProp color={AP6_COLORS.accent} accentColor={AP6_COLORS.highlight} tiltDeg={8} wavePhase={frame * 0.2} label="BADAR" height={240} />
      </div>

      {/* Panji Quraisy (kanan, tumbang saat Abu Jahal jatuh) */}
      <div style={{ position: "absolute", left: 720 + quraisyShiftX * 0.55, top: 730 }}>
        <BannerProp
          color={AP6_COLORS.danger}
          accentColor={AP6_COLORS.sand}
          tiltDeg={interpolate(fallProgress, [0, 1], [-8, -80])}
          wavePhase={frame * 0.22 * (1 - fallProgress * 0.85)}
          label="QURAISY"
          height={240}
        />
      </div>

      {/* Kartu status Abu Jahal dengan aset kanonis abu-jahal.svg */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 145,
          padding: "16px 26px",
          borderRadius: 20,
          backgroundColor: "rgba(245, 226, 223, 0.96)",
          border: `2.5px solid ${AP6_COLORS.danger}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: abuJahalCard,
          transform: `translateY(${(1 - abuJahalCard) * 16}px)`,
        }}
      >
        {/* Potret kanonis Abu Jahal (tumbang / memudar) */}
        <div
          style={{
            width: 118,
            height: 150,
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "rgba(139, 45, 38, 0.12)",
            border: `1.5px solid ${AP6_COLORS.danger}`,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <CanonicalCharacter
            id="abu-jahal"
            height={142}
            flipX={-1}
            tiltDeg={interpolate(fallProgress, [0, 1], [0, -10])}
            opacity={interpolate(fallProgress, [0, 1], [1, 0.72])}
            filter={fallProgress > 0.5 ? "grayscale(0.45)" : undefined}
            showShadow={false}
          />
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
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
              lineHeight: 1.15,
            }}
          >
            Abu Jahal Akhirnya Tumbang
          </span>
        </div>

        <svg width={52} height={52} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
          <circle cx={26} cy={26} r={23} fill={AP6_COLORS.danger} />
          <path d="M 17 17 L 35 35 M 35 17 L 17 35" stroke="#FFFDF8" strokeWidth={4.5} strokeLinecap="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};


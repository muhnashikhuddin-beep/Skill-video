import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SAFE_ZONE, NIB2_SCENES } from "../theme";

const HOT_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  bx: 48 + random(`p2s4-hx-${i}`) * 330,
  by: 48 + random(`p2s4-hy-${i}`) * 240,
  vx: (random(`p2s4-hvx-${i}`) > 0.5 ? 1 : -1) * (3.2 + random(`p2s4-hvs-${i}`) * 2.6),
  vy: (random(`p2s4-hvy-${i}`) > 0.5 ? 1 : -1) * (2.6 + random(`p2s4-hvys-${i}`) * 2.4),
}));

const COLD_GRID = [
  [110, 90], [210, 90], [310, 90],
  [110, 175], [210, 175], [310, 175],
  [110, 260], [210, 260], [310, 260],
];

function pingPong(val: number, min: number, max: number): number {
  const span = max - min;
  const mod = (((val - min) % (2 * span)) + 2 * span) % (2 * span);
  return mod <= span ? min + mod : max - (mod - span);
}

export const Scene04Termodinamika: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sRoot = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sHot = spring({ frame: Math.max(0, frame - 14), fps, config: NIB2_MOTION.springCalm });
  const sCold = spring({ frame: Math.max(0, frame - 26), fps, config: NIB2_MOTION.springCalm });

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader
        sceneNumber={NIB2_SCENES.termodinamika.number}
        sceneLabel={NIB2_SCENES.termodinamika.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 28,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 20,
            backgroundColor: NIB2_COLORS.secondary,
            color: "#FFFDF8",
            textAlign: "center",
            opacity: sRoot,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#D9E4EC" }}>
            Fisika Termodinamika Modern
          </div>
          <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 36, fontWeight: 700 }}>
            Energi Kinetik &amp; Ikatan Molekul
          </div>
        </div>

        {/* Side-by-side: Membakar vs Membeku */}
        <div style={{ display: "flex", gap: 22 }}>
          {/* Panas / Membakar */}
          <div
            style={{
              flex: 1,
              padding: "22px 18px",
              borderRadius: 22,
              backgroundColor: "#FDF3EC",
              border: `2.5px solid ${NIB2_COLORS.accent}`,
              opacity: sHot,
              transform: `translateY(${(1 - sHot) * 14}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: NIB2_COLORS.accent, textTransform: "uppercase", textAlign: "center" }}>
              Suhu Tinggi
            </div>
            <div style={{ marginTop: 4, fontFamily: NIB2_FONTS.serif, fontSize: 30, fontWeight: 700, color: NIB2_COLORS.text, textAlign: "center" }}>
              Membakar
            </div>
            <svg width={420} height={330} viewBox="0 0 420 330" style={{ width: "100%", height: "auto", marginTop: 12 }}>
              <rect x={6} y={6} width={408} height={318} rx={16} fill="#FFFDF8" stroke="#E7C6B9" strokeWidth={2} />
              {HOT_PARTICLES.map((p, i) => {
                const cx = pingPong(p.bx + frame * p.vx, 28, 392);
                const cy = pingPong(p.by + frame * p.vy, 28, 302);
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={22} fill="#FF7B29" opacity={0.18} />
                    <circle cx={cx} cy={cy} r={12} fill="#D94E1F" />
                  </g>
                );
              })}
            </svg>
            <div style={{ marginTop: 12, fontFamily: NIB2_FONTS.sans, fontSize: 22, color: NIB2_COLORS.muted, textAlign: "center", lineHeight: 1.4 }}>
              Gerak partikel cepat &amp; acak
            </div>
          </div>

          {/* Dingin / Membeku */}
          <div
            style={{
              flex: 1,
              padding: "22px 18px",
              borderRadius: 22,
              backgroundColor: "#EDF6FC",
              border: "2.5px solid #2C7DA0",
              opacity: sCold,
              transform: `translateY(${(1 - sCold) * 14}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: "#2C7DA0", textTransform: "uppercase", textAlign: "center" }}>
              Suhu Rendah
            </div>
            <div style={{ marginTop: 4, fontFamily: NIB2_FONTS.serif, fontSize: 30, fontWeight: 700, color: NIB2_COLORS.text, textAlign: "center" }}>
              Membeku
            </div>
            <svg width={420} height={330} viewBox="0 0 420 330" style={{ width: "100%", height: "auto", marginTop: 12 }}>
              <rect x={6} y={6} width={408} height={318} rx={16} fill="#FFFDF8" stroke="#BBDCEB" strokeWidth={2} />
              {/* Ikatan kristal */}
              {[0, 1, 2].map((r) => (
                <line key={`hr-${r}`} x1={110} y1={90 + r * 85} x2={310} y2={90 + r * 85} stroke="#7AC2E0" strokeWidth={3} />
              ))}
              {[0, 1, 2].map((c) => (
                <line key={`vr-${c}`} x1={110 + c * 100} y1={90} x2={110 + c * 100} y2={260} stroke="#7AC2E0" strokeWidth={3} />
              ))}
              {COLD_GRID.map(([bx, by], i) => {
                const jx = Math.sin(frame * 0.08 + i * 1.4) * 2.5;
                const jy = Math.cos(frame * 0.09 + i * 1.7) * 2.5;
                return (
                  <g key={i}>
                    <circle cx={bx + jx} cy={by + jy} r={19} fill="#5ce1e6" opacity={0.22} />
                    <circle cx={bx + jx} cy={by + jy} r={11} fill="#2C7DA0" />
                  </g>
                );
              })}
            </svg>
            <div style={{ marginTop: 12, fontFamily: NIB2_FONTS.sans, fontSize: 22, color: NIB2_COLORS.muted, textAlign: "center", lineHeight: 1.4 }}>
              Ikatan molekul rapat &amp; teratur
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

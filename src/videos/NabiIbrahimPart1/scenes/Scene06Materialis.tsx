import React from "react";
import {
  AbsoluteFill,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 06 — Penolakan Kaum Materialis (88.20 -> 101.20s, 390f).
 * Tanpa karakter orang-orangan & tanpa spotlight banding.
 * Di bawah kartu klaim: simulasi 2D/SVG partikel oksigen (O2) & partikel energi panas
 * merah-oranye bertabrakan memicu pendar reaksi pembakaran (100% deterministik).
 */
const O2_MOLECULES = Array.from({ length: 7 }, (_, i) => ({
  baseX: 140 + random(`s06-ox-${i}`) * 640,
  baseY: 110 + random(`s06-oy-${i}`) * 330,
  vx: (random(`s06-ovx-${i}`) > 0.5 ? 1 : -1) * (1.2 + random(`s06-ovs-${i}`) * 1.1),
  vy: (random(`s06-ovy-${i}`) > 0.5 ? 1 : -1) * (0.9 + random(`s06-ovys-${i}`) * 1.0),
  rotSpeed: (random(`s06-or-${i}`) - 0.5) * 0.08,
  phase: random(`s06-op-${i}`) * Math.PI * 2,
}));

const HEAT_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  baseX: 90 + random(`s06-hx-${i}`) * 740,
  baseY: 80 + random(`s06-hy-${i}`) * 380,
  vx: (random(`s06-hvx-${i}`) > 0.5 ? 1 : -1) * (1.8 + random(`s06-hvs-${i}`) * 1.6),
  vy: (random(`s06-hvy-${i}`) > 0.5 ? 1 : -1) * (1.5 + random(`s06-hvys-${i}`) * 1.4),
  r: 7 + random(`s06-hr-${i}`) * 6,
}));

const COLLISION_CENTERS = [
  { cx: 290, cy: 250, period: 68, offset: 8 },
  { cx: 520, cy: 215, period: 58, offset: 31 },
  { cx: 650, cy: 330, period: 74, offset: 52 },
];

function pingPong(val: number, min: number, max: number): number {
  const span = max - min;
  const mod = (((val - min) % (2 * span)) + 2 * span) % (2 * span);
  return mod <= span ? min + mod : max - (mod - span);
}

export const Scene06Materialis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.materialis.startSec + frame / fps;

  const sCard = spring({
    frame: Math.max(0, Math.round((absSec - 90.33) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const sSim = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const showOksigen = absSec >= 96.03;
  const showPanas = absSec >= 97.03;
  const showPasti = absSec >= 98.14;

  // Intensitas tabrakan meningkat ketika narator menyebut "pasti terbakar"
  const energyBoost = showPasti ? 1.45 : showPanas ? 1.2 : 1.0;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background:
          "linear-gradient(180deg, #0B121C 0%, #131F2E 52%, #19171B 82%, #0D0E12 100%)",
      }}
    >
      {/* Gradasi radial lembut tanpa banding */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 55% at 50% 62%, rgba(255, 118, 41, 0.16) 0%, rgba(19, 31, 46, 0) 74%)",
        }}
      />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.materialis.number}
        sceneLabel={NIB1_SCENES.materialis.label}
        tone="dark"
      />

      {/* Kartu Klaim Kaum Materialis */}
      <div
        style={{
          position: "absolute",
          top: 210,
          left: 80,
          right: 80,
          padding: "30px 32px",
          borderRadius: 24,
          backgroundColor: "rgba(16, 25, 38, 0.9)",
          border: "2px solid rgba(255, 140, 82, 0.52)",
          boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
          opacity: sCard,
          transform: `translateY(${(1 - sCard) * 18}px)`,
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.sans,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#FF9F68",
          }}
        >
          Klaim Kaum Materialis
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: NIB1_FONTS.serif,
            fontSize: 38,
            fontWeight: 700,
            color: "#FFF8EB",
            lineHeight: 1.3,
          }}
        >
          Menolak Mukjizat Secara Mutlak
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
          }}
        >
          <span
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "rgba(255,255,255,0.1)",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 25,
              fontWeight: 700,
              color: "#FFF",
            }}
          >
            Tubuh Manusia
          </span>
          {showOksigen && (
            <span
              style={{
                padding: "10px 18px",
                borderRadius: 12,
                backgroundColor: "rgba(86, 178, 224, 0.2)",
                border: "1px solid #56B2E0",
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                fontWeight: 700,
                color: "#CBEBFF",
              }}
            >
              + Oksigen (O₂)
            </span>
          )}
          {showPanas && (
            <span
              style={{
                padding: "10px 18px",
                borderRadius: 12,
                backgroundColor: "rgba(255, 123, 41, 0.24)",
                border: "1px solid #FF7B29",
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                fontWeight: 700,
                color: "#FFD4A8",
              }}
            >
              + Partikel Panas
            </span>
          )}
        </div>

        {showPasti && (
          <div
            style={{
              marginTop: 20,
              padding: "16px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(184, 93, 67, 0.3)",
              borderLeft: `6px solid ${NIB1_COLORS.ember}`,
              fontFamily: NIB1_FONTS.sans,
              fontSize: 27,
              fontWeight: 800,
              color: "#FFE39E",
            }}
          >
            = Pasti Terbakar (Tanpa Tawar-Menawar)
          </div>
        )}
      </div>

      {/* Simulasi 2D/SVG Reaksi O2 + Energi Panas */}
      <div
        style={{
          position: "absolute",
          top: 760,
          left: 80,
          right: 80,
          borderRadius: 24,
          backgroundColor: "rgba(11, 18, 28, 0.86)",
          border: "1.5px solid rgba(255, 159, 104, 0.28)",
          padding: "20px 20px 16px",
          boxShadow: "0 18px 42px rgba(0,0,0,0.4)",
          opacity: sSim,
          transform: `translateY(${(1 - sSim) * 20}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
            paddingLeft: 8,
            paddingRight: 8,
          }}
        >
          <span
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.72)",
            }}
          >
            Simulasi Reaksi Pembakaran
          </span>
          <div style={{ display: "flex", gap: 16, fontSize: 19, fontFamily: NIB1_FONTS.sans }}>
            <span style={{ color: "#7ED9FF", fontWeight: 700 }}>● O₂</span>
            <span style={{ color: "#FF7B29", fontWeight: 700 }}>● Energi Panas</span>
          </div>
        </div>

        <svg
          width={880}
          height={520}
          viewBox="0 0 880 520"
          style={{ display: "block", width: "100%", height: "auto" }}
        >
          <defs>
            <radialGradient id="s06-burst" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF1B8" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#FF7B29" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FF4D1A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="s06-heat" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFD166" />
              <stop offset="55%" stopColor="#FF6B1A" />
              <stop offset="100%" stopColor="#A62B0A" />
            </radialGradient>
            <radialGradient id="s06-o2" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#D6F5FF" />
              <stop offset="55%" stopColor="#4EA8DE" />
              <stop offset="100%" stopColor="#1B4D75" />
            </radialGradient>
          </defs>

          {/* Grid ruang reaksi tipis */}
          {[130, 260, 390].map((y) => (
            <line
              key={`h-${y}`}
              x1={0}
              y1={y}
              x2={880}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1}
            />
          ))}
          {[220, 440, 660].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={520}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1}
            />
          ))}

          {/* Pendar tumbukan & gelombang reaksi pembakaran */}
          {COLLISION_CENTERS.map((c, idx) => {
            const t = ((frame + c.offset) % c.period) / c.period;
            const burstR = 16 + t * (96 * energyBoost);
            const alpha = Math.pow(1 - t, 1.6) * (showPasti ? 0.92 : 0.65);
            return (
              <g key={`col-${idx}`}>
                <circle cx={c.cx} cy={c.cy} r={burstR} fill="url(#s06-burst)" opacity={alpha} />
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={burstR * 0.72}
                  fill="none"
                  stroke="#FFD166"
                  strokeWidth={2.5}
                  opacity={alpha * 0.7}
                />
              </g>
            );
          })}

          {/* Molekul Oksigen (O2) berpasangan */}
          {O2_MOLECULES.map((m, idx) => {
            const cx = pingPong(m.baseX + frame * m.vx * energyBoost, 72, 808);
            const cy = pingPong(m.baseY + frame * m.vy * energyBoost, 64, 456);
            const angle = m.phase + frame * m.rotSpeed;
            const dx = Math.cos(angle) * 18;
            const dy = Math.sin(angle) * 18;
            return (
              <g key={`o2-${idx}`}>
                <line
                  x1={cx - dx}
                  y1={cy - dy}
                  x2={cx + dx}
                  y2={cy + dy}
                  stroke="#B8ECFF"
                  strokeWidth={5}
                  opacity={0.75}
                />
                <circle cx={cx - dx} cy={cy - dy} r={16} fill="url(#s06-o2)" />
                <circle cx={cx + dx} cy={cy + dy} r={16} fill="url(#s06-o2)" />
                <text
                  x={cx - dx}
                  y={cy - dy + 5}
                  textAnchor="middle"
                  fill="#0B2235"
                  fontSize={13}
                  fontWeight={800}
                  fontFamily={NIB1_FONTS.sans}
                >
                  O
                </text>
                <text
                  x={cx + dx}
                  y={cy + dy + 5}
                  textAnchor="middle"
                  fill="#0B2235"
                  fontSize={13}
                  fontWeight={800}
                  fontFamily={NIB1_FONTS.sans}
                >
                  O
                </text>
              </g>
            );
          })}

          {/* Partikel Energi Panas Merah-Oranye */}
          {HEAT_PARTICLES.map((p, idx) => {
            const cx = pingPong(p.baseX + frame * p.vx * energyBoost, 34, 846);
            const cy = pingPong(p.baseY + frame * p.vy * energyBoost, 34, 486);
            const pulse = 1 + Math.sin(frame * 0.25 + idx) * 0.16;
            return (
              <g key={`heat-${idx}`}>
                <circle cx={cx} cy={cy} r={p.r * 2.2 * pulse} fill="#FF7B29" opacity={0.2} />
                <circle cx={cx} cy={cy} r={p.r * pulse} fill="url(#s06-heat)" />
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

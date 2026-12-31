import React, { useId } from "react";
import { AP6_COLORS } from "../theme";

/**
 * Kumpulan properti vektor SVG editorial untuk Ammar Part 6.
 * Seluruh ID clipPath/gradient unik per instance via useId() dan bebas Math.random().
 */

export const DesertHorizon: React.FC<{
  scrollX?: number;
  height?: number;
}> = ({ scrollX = 0, height = 220 }) => {
  const s1 = -((scrollX * 0.25) % 920);
  const s2 = -((scrollX * 0.55) % 920);

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 920 ${height}`}
      preserveAspectRatio="none"
      style={{ display: "block", overflow: "hidden" }}
    >
      {/* Bukit jauh */}
      <g transform={`translate(${s1} 0)`}>
        <path
          d={`M 0 ${height} Q 180 ${height * 0.28} 410 ${height * 0.55} T 920 ${height * 0.48} T 1420 ${height * 0.55} T 1840 ${height * 0.48} L 1840 ${height} Z`}
          fill={AP6_COLORS.sand}
          opacity={0.75}
        />
      </g>
      {/* Bukit tengah */}
      <g transform={`translate(${s2} 0)`}>
        <path
          d={`M 0 ${height} Q 240 ${height * 0.5} 520 ${height * 0.72} T 920 ${height * 0.65} T 1440 ${height * 0.72} T 1840 ${height * 0.65} L 1840 ${height} Z`}
          fill={AP6_COLORS.dust}
          opacity={0.9}
        />
      </g>
      {/* Garis tanah tegas */}
      <line
        x1={0}
        y1={height - 2}
        x2={920}
        y2={height - 2}
        stroke={AP6_COLORS.text}
        strokeWidth={2.5}
      />
    </svg>
  );
};

export const MasjidNabawiBg: React.FC<{
  sunbeamOpacity?: number;
  width?: number;
  height?: number;
}> = ({ sunbeamOpacity = 0.45, width = 920, height = 560 }) => {
  const uid = useId().replace(/:/g, "");
  const beamId = `${uid}-beam`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 920 560"
      style={{ display: "block", overflow: "hidden", borderRadius: 18 }}
    >
      <defs>
        <linearGradient id={beamId} x1="1" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#F5D993" stopOpacity={0.72} />
          <stop offset="65%" stopColor="#F5D993" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#F5D993" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Langit hangat Madinah */}
      <rect width={920} height={560} fill="#F3EADF" />

      {/* Matahari lembut di kanan atas */}
      <circle cx={785} cy={104} r={62} fill="#F3DFB1" opacity={0.9} />
      <circle cx={785} cy={104} r={42} fill="#EED28C" opacity={0.85} />

      {/* Siluet pohon kurma di belakang dinding */}
      {[120, 260, 680].map((px, i) => (
        <g key={i} transform={`translate(${px} 230)`} opacity={0.45}>
          <path
            d={`M -8 120 Q ${i % 2 === 0 ? -16 : 12} 40 0 0`}
            fill="none"
            stroke={AP6_COLORS.robeBrown}
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path d="M 0 0 Q -48 -24 -74 12" fill="none" stroke={AP6_COLORS.accent} strokeWidth={8} strokeLinecap="round" />
          <path d="M 0 0 Q -36 -54 -62 -36" fill="none" stroke={AP6_COLORS.accent} strokeWidth={7} strokeLinecap="round" />
          <path d="M 0 0 Q 34 -52 64 -32" fill="none" stroke={AP6_COLORS.accent} strokeWidth={7} strokeLinecap="round" />
          <path d="M 0 0 Q 52 -20 76 16" fill="none" stroke={AP6_COLORS.accent} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}

      {/* Dinding bata tanah Masjid Nabawi */}
      <rect x={0} y={290} width={920} height={150} fill="#DFC3A0" stroke={AP6_COLORS.text} strokeWidth={2.4} />
      {/* Pola bata tipis */}
      {[320, 355, 390, 425].map((y, row) => (
        <g key={y} opacity={0.28}>
          <line x1={0} y1={y} x2={920} y2={y} stroke={AP6_COLORS.clayDark} strokeWidth={1.6} />
          {Array.from({ length: 12 }, (_, col) => (
            <line
              key={col}
              x1={col * 82 + (row % 2) * 40}
              y1={y - 35}
              x2={col * 82 + (row % 2) * 40}
              y2={y}
              stroke={AP6_COLORS.clayDark}
              strokeWidth={1.6}
            />
          ))}
        </g>
      ))}

      {/* Tiang batang kurma (Jiz'u an-Nakhl) */}
      {[155, 355, 565, 765].map((cx) => (
        <g key={cx}>
          <rect
            x={cx - 19}
            y={128}
            width={38}
            height={322}
            fill="#8D6846"
            stroke={AP6_COLORS.text}
            strokeWidth={2.6}
          />
          {[168, 212, 256, 300, 344, 388].map((ly) => (
            <path
              key={ly}
              d={`M ${cx - 18} ${ly} Q ${cx} ${ly + 8} ${cx + 18} ${ly}`}
              fill="none"
              stroke="#5A3F29"
              strokeWidth={2}
              opacity={0.55}
            />
          ))}
        </g>
      ))}

      {/* Atap pelepah kurma (Jarid) */}
      <rect x={0} y={102} width={920} height={34} fill={AP6_COLORS.robeBrown} stroke={AP6_COLORS.text} strokeWidth={2.6} />
      <path d="M 0 136 L 920 136" stroke={AP6_COLORS.highlight} strokeWidth={3} opacity={0.65} />

      {/* Lantai halaman pasir */}
      <rect x={0} y={440} width={920} height={120} fill={AP6_COLORS.sand} />
      <line x1={0} y1={440} x2={920} y2={440} stroke={AP6_COLORS.text} strokeWidth={2.5} />

      {/* Cahaya hangat keemasan masuk dari kanan atas (simbol kehadiran penuh rahmat tanpa menggambar sosok beliau) */}
      <polygon
        points="920,0 590,0 240,560 720,560"
        fill={`url(#${beamId})`}
        opacity={sunbeamOpacity}
      />
    </svg>
  );
};

export const RewardScales: React.FC<{
  tiltDeg?: number;
  highlightLeft?: boolean;
  highlightRight?: boolean;
  size?: number;
}> = ({ tiltDeg = 0, highlightLeft = false, highlightRight = false, size = 320 }) => {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 320 220" style={{ overflow: "visible" }}>
      {/* Tiang utama */}
      <rect x={152} y={34} width={16} height={154} rx={4} fill={AP6_COLORS.iron} />
      <path d="M 96 196 L 224 196 L 210 180 L 110 180 Z" fill={AP6_COLORS.highlight} stroke={AP6_COLORS.text} strokeWidth={2.5} />
      <circle cx={160} cy={36} r={12} fill={AP6_COLORS.highlight} stroke={AP6_COLORS.text} strokeWidth={2.5} />

      {/* Lengan timbangan berputar */}
      <g transform={`translate(160 36) rotate(${tiltDeg})`}>
        <line x1={-110} y1={0} x2={110} y2={0} stroke={AP6_COLORS.text} strokeWidth={6} strokeLinecap="round" />

        {/* Sisi kanan: 1 pahala */}
        <g transform={`translate(104 0) rotate(${-tiltDeg})`}>
          <line x1={0} y1={0} x2={-26} y2={76} stroke={AP6_COLORS.textSecondary} strokeWidth={2.2} />
          <line x1={0} y1={0} x2={26} y2={76} stroke={AP6_COLORS.textSecondary} strokeWidth={2.2} />
          <path d="M -38 76 Q 0 100 38 76 Z" fill={AP6_COLORS.surfaceMuted} stroke={AP6_COLORS.text} strokeWidth={2.4} />
          <circle
            cx={0}
            cy={62}
            r={18}
            fill={highlightRight ? AP6_COLORS.accent : AP6_COLORS.sandDark}
            stroke={AP6_COLORS.text}
            strokeWidth={2.2}
          />
          <text
            x={0}
            y={69}
            textAnchor="middle"
            fill="#FFFDF8"
            fontSize={20}
            fontWeight={800}
            fontFamily="sans-serif"
          >
            1
          </text>
        </g>

        {/* Sisi kiri: 2 pahala (Ammar) */}
        <g transform={`translate(-104 0) rotate(${-tiltDeg})`}>
          <line x1={0} y1={0} x2={-28} y2={76} stroke={AP6_COLORS.textSecondary} strokeWidth={2.2} />
          <line x1={0} y1={0} x2={28} y2={76} stroke={AP6_COLORS.textSecondary} strokeWidth={2.2} />
          <path d="M -42 76 Q 0 102 42 76 Z" fill={AP6_COLORS.highlightSoft} stroke={AP6_COLORS.text} strokeWidth={2.4} />
          <circle
            cx={-17}
            cy={60}
            r={18}
            fill={highlightLeft ? AP6_COLORS.highlight : AP6_COLORS.sand}
            stroke={AP6_COLORS.text}
            strokeWidth={2.2}
          />
          <circle
            cx={17}
            cy={60}
            r={18}
            fill={highlightLeft ? AP6_COLORS.highlight : AP6_COLORS.sand}
            stroke={AP6_COLORS.text}
            strokeWidth={2.2}
          />
          <text x={-17} y={67} textAnchor="middle" fill={AP6_COLORS.text} fontSize={18} fontWeight={800} fontFamily="sans-serif">
            1
          </text>
          <text x={17} y={67} textAnchor="middle" fill={AP6_COLORS.text} fontSize={18} fontWeight={800} fontFamily="sans-serif">
            2
          </text>
        </g>
      </g>
    </svg>
  );
};

export const MilkBowl: React.FC<{
  size?: number;
  ripplePhase?: number;
  glowOpacity?: number;
}> = ({ size = 210, ripplePhase = 0, glowOpacity = 0.35 }) => {
  const uid = useId().replace(/:/g, "");
  const glowId = `${uid}-milk-glow`;

  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 220 172" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#F7E2AA" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#F7E2AA" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Halo cahaya hangat */}
      <circle cx={110} cy={78} r={96} fill={`url(#${glowId})`} opacity={glowOpacity} />

      {/* Bayangan meja/lantai */}
      <ellipse cx={110} cy={150} rx={68} ry={10} fill={AP6_COLORS.text} opacity={0.14} />

      {/* Badan mangkuk tanah liat */}
      <path
        d="M 28 66 Q 32 146 110 148 Q 188 146 192 66 Z"
        fill={AP6_COLORS.clay}
        stroke={AP6_COLORS.text}
        strokeWidth={3}
      />
      {/* Garis ornamen keramik */}
      <path
        d="M 38 96 Q 110 112 182 96"
        fill="none"
        stroke={AP6_COLORS.highlight}
        strokeWidth={3.5}
        opacity={0.75}
      />
      <path
        d="M 48 118 Q 110 132 172 118"
        fill="none"
        stroke={AP6_COLORS.clayDark}
        strokeWidth={2.5}
        opacity={0.6}
      />

      {/* Bibir mangkuk */}
      <ellipse cx={110} cy={66} rx={82} ry={22} fill={AP6_COLORS.clayDark} stroke={AP6_COLORS.text} strokeWidth={3} />
      {/* Permukaan susu putih hangat */}
      <ellipse cx={110} cy={66} rx={72} ry={16} fill="#FFFDF7" />

      {/* Riak susu halus */}
      <ellipse
        cx={110}
        cy={66}
        rx={20 + ((ripplePhase * 28) % 44)}
        ry={4 + ((ripplePhase * 6) % 9)}
        fill="none"
        stroke={AP6_COLORS.highlight}
        strokeWidth={2}
        opacity={Math.max(0, 0.7 - ((ripplePhase * 0.8) % 0.7))}
      />
      <ellipse
        cx={110}
        cy={66}
        rx={12 + (((ripplePhase + 0.5) * 28) % 44)}
        ry={2.5 + (((ripplePhase + 0.5) * 6) % 9)}
        fill="none"
        stroke={AP6_COLORS.dust}
        strokeWidth={1.6}
        opacity={Math.max(0, 0.65 - (((ripplePhase + 0.5) * 0.8) % 0.65))}
      />
    </svg>
  );
};

export const BrokenChain: React.FC<{
  /** 0 = terhubung utuh, 1 = terpecah & menjauh */
  breakProgress: number;
  width?: number;
}> = ({ breakProgress, width = 340 }) => {
  const split = Math.min(1, Math.max(0, breakProgress));
  const dx = split * 38;
  const rot = split * 18;

  return (
    <svg width={width} height={110} viewBox="0 0 340 110" style={{ overflow: "visible" }}>
      {/* Mata rantai kiri */}
      <g transform={`translate(${-dx} ${split * 8}) rotate(${-rot} 120 55)`}>
        <rect x={28} y={37} width={66} height={36} rx={18} fill="none" stroke={AP6_COLORS.iron} strokeWidth={11} />
        <rect x={78} y={37} width={66} height={36} rx={18} fill="none" stroke={AP6_COLORS.iron} strokeWidth={11} />
      </g>
      {/* Mata rantai kanan */}
      <g transform={`translate(${dx} ${split * 8}) rotate(${rot} 220 55)`}>
        <rect x={196} y={37} width={66} height={36} rx={18} fill="none" stroke={AP6_COLORS.iron} strokeWidth={11} />
        <rect x={246} y={37} width={66} height={36} rx={18} fill="none" stroke={AP6_COLORS.iron} strokeWidth={11} />
      </g>

      {/* Percikan patah di tengah */}
      {split > 0.05 && split < 0.95 && (
        <g transform="translate(170 55)" opacity={1 - split * 0.75}>
          {[-55, -20, 20, 55, 130, 165, 200, 235].map((ang, i) => {
            const rad = (ang * Math.PI) / 180;
            const r1 = 10 + split * 22;
            const r2 = r1 + 16;
            return (
              <line
                key={i}
                x1={Math.cos(rad) * r1}
                y1={Math.sin(rad) * r1}
                x2={Math.cos(rad) * r2}
                y2={Math.sin(rad) * r2}
                stroke={i % 2 === 0 ? AP6_COLORS.highlight : AP6_COLORS.clay}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};

export const BannerProp: React.FC<{
  color: string;
  accentColor: string;
  /** 0 = tegak, 90 = tumbang rata */
  tiltDeg?: number;
  wavePhase?: number;
  label?: string;
  height?: number;
}> = ({ color, accentColor, tiltDeg = 0, wavePhase = 0, label, height = 220 }) => {
  const wave = Math.sin(wavePhase) * 9;
  return (
    <svg width={170} height={height} viewBox="0 0 170 220" style={{ overflow: "visible" }}>
      <g transform={`translate(28 206) rotate(${tiltDeg}) translate(-28 -206)`}>
        {/* Tiang */}
        <line x1={28} y1={208} x2={28} y2={20} stroke={AP6_COLORS.text} strokeWidth={6} strokeLinecap="round" />
        <circle cx={28} cy={18} r={7} fill={accentColor} stroke={AP6_COLORS.text} strokeWidth={2.2} />
        {/* Bendera berkibar */}
        <path
          d={`M 30 32 Q 78 ${24 + wave} 138 ${34 - wave * 0.6} L 122 66 L 140 94 Q 80 ${100 + wave * 0.5} 30 88 Z`}
          fill={color}
          stroke={AP6_COLORS.text}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <line x1={32} y1={60} x2={116} y2={60} stroke={accentColor} strokeWidth={2.4} opacity={0.85} />
        {label && (
          <text
            x={76}
            y={54}
            textAnchor="middle"
            fill="#FFFDF8"
            fontSize={14}
            fontWeight={700}
            letterSpacing="0.06em"
            fontFamily="sans-serif"
          >
            {label}
          </text>
        )}
      </g>
    </svg>
  );
};

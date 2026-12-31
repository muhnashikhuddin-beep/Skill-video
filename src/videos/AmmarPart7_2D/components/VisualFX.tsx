import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * Modul efek visual deterministik & CPU-friendly untuk AmmarPart7-2D (Medan Shiffin / tepi Eufrat):
 * 1. FractalBranchTree      — Pohon gurun bercabang fraktal rekursif dengan ayunan angin
 * 2. VolumetricLightShafts  — Sinar volumetrik / god rays diagonal dengan alpha mask
 * 3. FlowWindWisps          — Partikel debu & garis angin ter-adveksi vektor flow map
 * 4. EuphratesReflectionBand— Refleksi planar tepi sungai Eufrat dengan displacement map,
 *                             flow-map ripples, alpha mask, Fresnel, dan emissive bloom
 * 5. EmissiveBloomOrb       — Sumber cahaya emisif dengan multi-layer radial bloom (screen)
 * 6. ProceduralGrainOverlay — Tekstur butir prosedural halus untuk kedalaman sinematik
 */

// Hash deterministik (tanpa Math.random)
function hash2(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// 2D flow field vektor sederhana (curl-like dual wave) untuk adveksi angin & riak air
function flowVector(u: number, v: number, t: number): [number, number] {
  const vx = Math.sin(v * 6.2 + t * 0.9) * 0.6 + Math.cos(u * 3.7 - t * 0.5) * 0.4;
  const vy = Math.cos(u * 5.4 + t * 0.7) * 0.35 + Math.sin(v * 4.1 + t * 0.6) * 0.25;
  return [vx, vy];
}

// ── 1. FRACTAL BRANCHING TREE (Pohon akasia/tamariska gurun bercabang rekursif) ──
interface BranchSeg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  depth: number;
}

function buildFractalBranches(
  x: number,
  y: number,
  len: number,
  angleDeg: number,
  width: number,
  depth: number,
  maxDepth: number,
  seed: number,
  swayDeg: number,
  out: BranchSeg[]
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const x2 = x + Math.cos(rad) * len;
  const y2 = y + Math.sin(rad) * len;
  out.push({ x1: x, y1: y, x2, y2, width, depth });

  if (depth >= maxDepth) return;

  const h1 = hash2(seed + depth * 13, x * 0.1 + y * 0.05);
  const h2 = hash2(seed + depth * 29 + 7, x * 0.07 - y * 0.08);
  const spreadLeft = 18 + h1 * 18;
  const spreadRight = 17 + h2 * 19;
  const lenFactorL = 0.68 + h1 * 0.1;
  const lenFactorR = 0.66 + h2 * 0.12;
  const swayScale = 1 + depth * 0.35;

  buildFractalBranches(
    x2,
    y2,
    len * lenFactorL,
    angleDeg - spreadLeft + swayDeg * swayScale,
    width * 0.68,
    depth + 1,
    maxDepth,
    seed + 3.7,
    swayDeg,
    out
  );
  buildFractalBranches(
    x2,
    y2,
    len * lenFactorR,
    angleDeg + spreadRight + swayDeg * swayScale * 0.9,
    width * 0.66,
    depth + 1,
    maxDepth,
    seed + 11.3,
    swayDeg,
    out
  );
  // Cabang tengah fraktal tambahan pada level awal agar siluet rimbun natural
  if (depth === 1 && h1 > 0.35) {
    buildFractalBranches(
      x2,
      y2,
      len * 0.62,
      angleDeg + (h2 - 0.5) * 14 + swayDeg * swayScale,
      width * 0.56,
      depth + 1,
      maxDepth,
      seed + 23.1,
      swayDeg,
      out
    );
  }
}

export const FractalBranchTree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  seed?: number;
  color?: string;
  leafColor?: string;
  maxDepth?: number;
  opacity?: number;
}> = ({
  x,
  y,
  scale = 1,
  seed = 1,
  color = "#3A2820",
  leafColor = "#4C5E45",
  maxDepth = 4,
  opacity = 0.85,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.045 + seed * 1.4) * 2.2;
  const segs: BranchSeg[] = [];
  buildFractalBranches(0, 0, 56 * scale, 0, 8.5 * scale, 0, maxDepth, seed, sway, segs);

  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {/* Ground ambient occlusion di pangkal akar */}
      <ellipse cx={0} cy={2} rx={36 * scale} ry={7 * scale} fill="#1A120E" opacity={0.42} />
      {segs.map((s, idx) => (
        <React.Fragment key={idx}>
          <line
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={color}
            strokeWidth={Math.max(1.2, s.width)}
            strokeLinecap="round"
          />
          {s.depth === maxDepth && (
            <ellipse
              cx={s.x2}
              cy={s.y2}
              rx={13 * scale}
              ry={6 * scale}
              fill={leafColor}
              opacity={0.72}
            />
          )}
        </React.Fragment>
      ))}
    </g>
  );
};

// ── 2. VOLUMETRIC LIGHT SHAFTS (God rays diagonal ber-alpha mask) ──
export const VolumetricLightShafts: React.FC<{
  id: string;
  tone?: "sunset" | "moonlight" | "amber";
  originX?: number;
  originY?: number;
  intensity?: number;
}> = ({
  id,
  tone = "sunset",
  originX = 240,
  originY = 260,
  intensity = 0.24,
}) => {
  const frame = useCurrentFrame();
  const colorMain =
    tone === "moonlight"
      ? "#DCEEFF"
      : tone === "amber"
        ? "#FFE49E"
        : "#FFD38A";

  const shafts = [
    { angle: 26, w1: 30, w2: 240, len: 1450, phase: 0.2 },
    { angle: 39, w1: 42, w2: 320, len: 1520, phase: 1.4 },
    { angle: 51, w1: 24, w2: 190, len: 1400, phase: 2.8 },
    { angle: 16, w1: 20, w2: 175, len: 1380, phase: 4.1 },
  ];

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    >
      <defs>
        <linearGradient id={`${id}-ray-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colorMain} stopOpacity={1} />
          <stop offset="48%" stopColor={colorMain} stopOpacity={0.35} />
          <stop offset="100%" stopColor={colorMain} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-fade-mask-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="76%" stopColor="#FFFFFF" stopOpacity={0.75} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-ray-mask`}>
          <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}-fade-mask-grad)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-ray-mask)`}>
        {shafts.map((sh, i) => {
          const pulse = 0.72 + Math.sin(frame * 0.04 + sh.phase) * 0.28;
          const sway = Math.sin(frame * 0.02 + sh.phase) * 1.4;
          return (
            <g
              key={i}
              transform={`translate(${originX} ${originY}) rotate(${sh.angle + sway})`}
              opacity={intensity * pulse}
            >
              <polygon
                points={`${-sh.w1},0 ${sh.w1},0 ${sh.w2},${sh.len} ${-sh.w2},${sh.len}`}
                fill={`url(#${id}-ray-grad)`}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ── 3. FLOW MAP WIND WISPS & DUST MOTES ──
export const FlowWindWisps: React.FC<{
  tone?: "gold" | "silver";
  count?: number;
  opacity?: number;
  areaTop?: number;
  areaHeight?: number;
}> = ({
  tone = "gold",
  count = 26,
  opacity = 0.55,
  areaTop = 420,
  areaHeight = 960,
}) => {
  const frame = useCurrentFrame();
  const t = frame * 0.035;
  const col = tone === "silver" ? "#E8F1FF" : "#FFE7A8";

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const u0 = hash2(i, 1.3);
        const v0 = hash2(i, 9.7);
        const [fx, fy] = flowVector(u0 * 3, v0 * 3, t);
        const x = ((u0 * 1080 + frame * (0.9 + hash2(i, 4.1) * 1.6) + fx * 38) % 1200) - 60;
        const y = areaTop + ((v0 * areaHeight + fy * 34 + areaHeight) % areaHeight);
        const r = 1.6 + hash2(i, 7.3) * 3.4;
        const alpha = (0.28 + 0.52 * (0.5 + 0.5 * Math.sin(frame * 0.09 + i * 1.7))) * opacity;

        // Setiap 4 partikel digambar sebagai helai angin flow-map memanjang
        if (i % 4 === 0) {
          const len = 34 + hash2(i, 2.9) * 52;
          return (
            <path
              key={i}
              d={`M ${x} ${y} Q ${x + len * 0.5} ${y + fy * 18} ${x + len} ${y + fy * 8}`}
              fill="none"
              stroke={col}
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={alpha * 0.48}
            />
          );
        }

        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * 2.8} fill={col} opacity={alpha * 0.16} />
            <circle cx={x} cy={y} r={r} fill="#FFFDF4" opacity={alpha} />
          </g>
        );
      })}
    </svg>
  );
};

// ── 4. PLANAR REFLECTION + DISPLACEMENT MAP + FLOW MAP (Tepi Sungai Eufrat di Shiffin) ──
export const EuphratesReflectionBand: React.FC<{
  id: string;
  topY: number;
  height?: number;
  tone?: "sunset" | "night";
  orbX?: number;
  orbColor?: string;
  extraOrbs?: Array<{ x: number; color: string; r: number }>;
}> = ({
  id,
  topY,
  height = 380,
  tone = "sunset",
  orbX = 540,
  orbColor = "#FFE3A1",
  extraOrbs = [],
}) => {
  const frame = useCurrentFrame();
  const baseFreqX = 0.018;
  const baseFreqY = 0.085 + Math.sin(frame * 0.04) * 0.008;
  const seed = Math.floor(frame / 4) % 50;

  return (
    <svg
      width={1080}
      height={height + 36}
      viewBox={`0 0 1080 ${height + 36}`}
      style={{
        position: "absolute",
        top: topY - 18,
        left: 0,
        pointerEvents: "none",
      }}
    >
      <defs>
        {/* Gradien permukaan air Fresnel (gelap dekat tepi atas, lebih dalam ke bawah) */}
        <linearGradient id={`${id}-water-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone === "night" ? "#213646" : "#6B5041"} stopOpacity={0.0} />
          <stop offset="12%" stopColor={tone === "night" ? "#1E3240" : "#5F4234"} stopOpacity={0.78} />
          <stop offset="45%" stopColor={tone === "night" ? "#132330" : "#3E2D26"} stopOpacity={0.88} />
          <stop offset="100%" stopColor={tone === "night" ? "#0E1821" : "#2A1F1A"} stopOpacity={0.94} />
        </linearGradient>

        {/* Alpha mask tepi air berombak lembut (shoreline fade) */}
        <linearGradient id={`${id}-shore-mask-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="14%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <mask id={`${id}-shore-mask`}>
          <rect x={0} y={0} width={1080} height={height + 36} fill={`url(#${id}-shore-mask-grad)`} />
        </mask>

        {/* Displacement Map prosedural (riakan permukaan air Eufrat) */}
        <filter id={`${id}-disp`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={`${baseFreqX} ${baseFreqY}`}
            numOctaves={2}
            seed={seed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={14}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Gradien pantulan emissive matahari/bulan di permukaan air */}
        <radialGradient id={`${id}-orb-ref`} cx="50%" cy="22%" r="55%">
          <stop offset="0%" stopColor={orbColor} stopOpacity={tone === "night" ? 0.44 : 0.56} />
          <stop offset="45%" stopColor={orbColor} stopOpacity={0.18} />
          <stop offset="100%" stopColor={orbColor} stopOpacity={0} />
        </radialGradient>
      </defs>

      <g mask={`url(#${id}-shore-mask)`}>
        {/* Dasar sungai gelap lembut */}
        <rect x={0} y={14} width={1080} height={height + 22} fill={`url(#${id}-water-grad)`} />

        {/* Grup planar reflection ter-displacement oleh feDisplacementMap */}
        <g filter={`url(#${id}-disp)`}>
          {/* Refleksi bukit gurun terbalik di tepi air */}
          <path
            d="M 0 36 Q 220 96 460 66 Q 740 112 1080 54 L 1080 28 L 0 28 Z"
            fill={tone === "night" ? "#263846" : "#6E4B3B"}
            opacity={0.48}
          />
          {/* Refleksi kolom cahaya utama (matahari senja / bulan sabit) */}
          <ellipse cx={orbX} cy={135} rx={170} ry={125} fill={`url(#${id}-orb-ref)`} />

          {/* Refleksi tambahan (mis. 3 bintang reuni Yasir, Sumayyah, Ammar) */}
          {extraOrbs.map((o, idx) => (
            <ellipse
              key={idx}
              cx={o.x}
              cy={88 + idx * 14}
              rx={o.r * 1.4}
              ry={o.r * 2.2}
              fill={o.color}
              opacity={0.28 + Math.sin(frame * 0.08 + idx) * 0.06}
            />
          ))}

          {/* Garis flow-map riak horizontal yang mengalir ke kanan */}
          {Array.from({ length: 16 }, (_, i) => {
            const ry = 44 + i * ((height - 32) / 16);
            const [fx] = flowVector(i * 0.4, ry * 0.02, frame * 0.05);
            const rw = 80 + hash2(i, 6.1) * 200;
            const rx = ((hash2(i, 3.2) * 1080 + frame * (0.6 + (i % 3) * 0.35) + fx * 28) % 1280) - 120;
            return (
              <line
                key={i}
                x1={rx}
                y1={ry}
                x2={rx + rw}
                y2={ry}
                stroke={orbColor}
                strokeWidth={i < 5 ? 2.6 : 1.5}
                strokeLinecap="round"
                opacity={tone === "night" ? 0.14 + (i < 4 ? 0.12 : 0) : 0.18 + (i < 4 ? 0.16 : 0)}
              />
            );
          })}
        </g>

        {/* Buih tepi pantai halus (shoreline contact AO + highlight) */}
        <path
          d="M 0 38 Q 270 30 540 40 T 1080 36"
          fill="none"
          stroke={tone === "night" ? "#BBD6EC" : "#F6CE8E"}
          strokeWidth={2}
          opacity={0.26}
        />
      </g>
    </svg>
  );
};

// ── 5. EMISSIVE & BLOOM ORB (Multi-layer radial bloom screen blend) ──
export const EmissiveBloomOrb: React.FC<{
  x: number;
  y: number;
  radius: number;
  color?: string;
  coreColor?: string;
  intensity?: number;
}> = ({
  x,
  y,
  radius,
  color = "#FFD982",
  coreColor = "#FFFDF4",
  intensity = 0.85,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.07 + x * 0.01) * 0.06;
  const r = radius * pulse;

  return (
    <div
      style={{
        position: "absolute",
        left: x - r * 3,
        top: y - r * 3,
        width: r * 6,
        height: r * 6,
        pointerEvents: "none",
        mixBlendMode: "screen",
        background: `radial-gradient(circle, ${coreColor} 0%, ${color} ${Math.round(14)}% , rgba(255,217,130,${(0.34 * intensity).toFixed(2)}) 34%, rgba(255,190,100,${(0.11 * intensity).toFixed(2)}) 62%, rgba(255,190,100,0) 74%)`,
        opacity: intensity,
      }}
    />
  );
};

// ── 6. PROCEDURAL GRAIN OVERLAY (Tekstur halus deterministik) ──
export const ProceduralGrainOverlay: React.FC<{ opacity?: number }> = ({
  opacity = 0.055,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <filter id="ap7-proc-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves={2} seed={11} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#ap7-proc-grain)" />
    </svg>
  </AbsoluteFill>
);

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanonicalCharacter } from "../components/CanonicalCharacter";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

const DUST_PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  baseX: 430 + (i % 6) * 32,
  baseY: 790 + Math.floor(i / 6) * 20,
  driftX: 38 + (i % 5) * 30,
  driftY: -95 - (i % 4) * 44,
  r: 4 + (i % 3) * 2.2,
  delay: i * 3,
}));

/**
 * Scene 02 — Masjid Nabawi Full Layar (7.25 -> 17.50s, 307 frames).
 * Tanpa background kertas lucek, memakai karakter kanonis ammar.svg.
 * Adab: tidak menggambarkan sosok Rasulullah ﷺ (diwakili sorot cahaya emas & debu terangkat).
 */
export const Scene02Masjid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  const dustLift = interpolate(frame, [115, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });
  const beamGlow = interpolate(frame, [95, 165], [0.3, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgeSpring = spring({
    frame: frame - 190,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const floorY = 1280;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #E8DCC7 0%, #F4E9D6 55%, #DFCA9F 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Arsitektur Masjid Nabawi full-screen 1080×1920 */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="nabawi-beam-full" x1="1" y1="0" x2="0.1" y2="1">
            <stop offset="0%" stopColor="#F8DE9A" stopOpacity={0.78} />
            <stop offset="65%" stopColor="#F8DE9A" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#F8DE9A" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Matahari lembut kanan atas */}
        <circle cx={910} cy={380} r={108} fill="#F4DFB0" opacity={0.88} />
        <circle cx={910} cy={380} r={72} fill="#EFD089" opacity={0.88} />

        {/* Siluet pohon kurma Madinah */}
        {[155, 360, 740].map((px, i) => (
          <g key={i} transform={`translate(${px} 760)`} opacity={0.44}>
            <path
              d={`M -10 260 Q ${i % 2 === 0 ? -24 : 18} 90 0 0`}
              fill="none"
              stroke={AP6_COLORS.robeBrown}
              strokeWidth={18}
              strokeLinecap="round"
            />
            <path d="M 0 0 Q -74 -36 -112 18" fill="none" stroke={AP6_COLORS.accent} strokeWidth={12} strokeLinecap="round" />
            <path d="M 0 0 Q -54 -78 -92 -52" fill="none" stroke={AP6_COLORS.accent} strokeWidth={10} strokeLinecap="round" />
            <path d="M 0 0 Q 52 -76 96 -46" fill="none" stroke={AP6_COLORS.accent} strokeWidth={10} strokeLinecap="round" />
            <path d="M 0 0 Q 80 -30 116 24" fill="none" stroke={AP6_COLORS.accent} strokeWidth={12} strokeLinecap="round" />
          </g>
        ))}

        {/* Dinding bata tanah Masjid Nabawi */}
        <rect x={0} y={885} width={1080} height={395} fill="#DDC09B" stroke={AP6_COLORS.text} strokeWidth={3} />
        {[955, 1025, 1095, 1165, 1235].map((y, row) => (
          <g key={y} opacity={0.28}>
            <line x1={0} y1={y} x2={1080} y2={y} stroke={AP6_COLORS.clayDark} strokeWidth={2} />
            {Array.from({ length: 12 }, (_, col) => (
              <line
                key={col}
                x1={col * 98 + (row % 2) * 48}
                y1={y - 70}
                x2={col * 98 + (row % 2) * 48}
                y2={y}
                stroke={AP6_COLORS.clayDark}
                strokeWidth={2}
              />
            ))}
          </g>
        ))}

        {/* Tiang batang kurma (Jiz'u an-Nakhl) */}
        {[145, 415, 675, 935].map((cx) => (
          <g key={cx}>
            <rect x={cx - 28} y={530} width={56} height={floorY - 530} fill="#8D6846" stroke={AP6_COLORS.text} strokeWidth={3} />
            {[600, 700, 800, 900, 1000, 1100, 1200].map((ly) => (
              <path
                key={ly}
                d={`M ${cx - 26} ${ly} Q ${cx} ${ly + 12} ${cx + 26} ${ly}`}
                fill="none"
                stroke="#5A3F29"
                strokeWidth={2.5}
                opacity={0.55}
              />
            ))}
          </g>
        ))}

        {/* Atap pelepah kurma (Jarid) */}
        <rect x={0} y={488} width={1080} height={46} fill={AP6_COLORS.robeBrown} stroke={AP6_COLORS.text} strokeWidth={3} />
        <line x1={0} y1={536} x2={1080} y2={536} stroke={AP6_COLORS.highlight} strokeWidth={4} opacity={0.7} />

        {/* Lantai halaman pasir penuh sampai bawah layar */}
        <rect x={0} y={floorY} width={1080} height={1920 - floorY} fill="#DCC294" />
        <line x1={0} y1={floorY} x2={1080} y2={floorY} stroke={AP6_COLORS.text} strokeWidth={3} />

        {/* Sorot cahaya emas penuh rahmat (tanpa menggambar sosok beliau ﷺ) */}
        <polygon points="1080,220 710,220 260,1520 840,1520" fill="url(#nabawi-beam-full)" opacity={beamGlow} />

        {/* Lengkungan lembut & debu terangkat dari sorban Ammar */}
        {dustLift > 0.05 && dustLift < 0.95 && (
          <path
            d="M 650 755 Q 530 680 410 770"
            fill="none"
            stroke={AP6_COLORS.highlight}
            strokeWidth={5.5}
            strokeLinecap="round"
            strokeDasharray="240"
            strokeDashoffset={interpolate(dustLift, [0, 0.5, 1], [240, 0, -240])}
            opacity={Math.sin(dustLift * Math.PI) * 0.85}
          />
        )}
        {DUST_PARTICLES.map((p) => {
          const lp = interpolate(frame, [118 + p.delay, 235 + p.delay], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: AP6_MOTION.easeOut,
          });
          if (lp <= 0 || lp >= 1) return null;
          return (
            <circle
              key={p.id}
              cx={p.baseX + p.driftX * lp}
              cy={p.baseY + p.driftY * lp}
              r={p.r * (1 - lp * 0.35)}
              fill={lp > 0.4 ? "#F6D782" : AP6_COLORS.clay}
              opacity={Math.sin(lp * Math.PI) * 0.9}
            />
          );
        })}
      </svg>

      {/* Header & judul atas */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.masjid.number}
        sceneLabel={AP6_SCENES.masjid.label}
        sceneStartFrame={AP6_SCENES.masjid.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 16}px)`,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: AP6_COLORS.highlightText,
            }}
          >
            Madinah Al-Munawwarah · Tahun 1 H
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.title,
              fontWeight: 700,
              lineHeight: 1.15,
              color: AP6_COLORS.text,
            }}
          >
            Pembangunan{" "}
            <span style={{ color: AP6_COLORS.accent }}>Masjid Nabawi</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Karakter kanonis Ammar bin Yasir */}
      <div
        style={{
          position: "absolute",
          left: 350,
          bottom: 585,
        }}
      >
        <CanonicalCharacter
          id="ammar"
          height={640}
          flipX={-1}
          tiltDeg={interpolate(dustLift, [0, 0.5, 1], [3, -1, -3])}
          bobY={Math.sin(frame * 0.08) * 4}
        />
      </div>

      {/* Lencana Rasulullah ﷺ bersabda */}
      <div
        style={{
          position: "absolute",
          top: 575,
          right: AP6_SAFE_ZONE.right,
          padding: "14px 26px",
          borderRadius: 14,
          backgroundColor: "rgba(253, 252, 249, 0.94)",
          border: `2px solid ${AP6_COLORS.highlight}`,
          opacity: badgeSpring,
          transform: `translateY(${(1 - badgeSpring) * 14}px)`,
        }}
      >
        <span
          style={{
            fontFamily: AP6_FONTS.serif,
            fontSize: 30,
            fontWeight: 700,
            color: AP6_COLORS.accent,
          }}
        >
          Rasulullah{" "}
          <span style={{ fontFamily: AP6_FONTS.arabic, fontSize: "1.22em" }}>
            ﷺ
          </span>{" "}
          bersabda
        </span>
      </div>
    </AbsoluteFill>
  );
};

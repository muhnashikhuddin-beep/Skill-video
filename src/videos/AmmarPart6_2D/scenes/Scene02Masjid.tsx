import { Hejaz } from "./Hejaz";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Worker } from "./Scene06Bilal";
import {
  EmissiveBloomOrb,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

// Rasulullah ﷺ remains off-camera to the right.
export const Scene02Masjid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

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
      <Hejaz place="city"/>
      <svg width={1080} height={1920} style={{position:"absolute",inset:0}}>
        <defs>
          <linearGradient id="trunk">
            <stop stopColor="#65432f"/><stop offset=".61" stopColor="#916444"/><stop offset="1" stopColor="#bc8d60"/>
          </linearGradient>
        </defs>
        {/* Dinding bata tanah Masjid Nabawi */}
        <rect x={0} y={885} width={1080} height={395} fill="#DDC09B" stroke="#72452e" strokeWidth={2} />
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
        {[88, 344, 1001].map((cx) => (
          <g key={cx}>
            <rect x={cx - 28} y={530} width={56} height={floorY - 530} fill="url(#trunk)" stroke="#72452e" strokeWidth={2} />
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
        <rect x={0} y={488} width={1080} height={46} fill={AP6_COLORS.robeBrown} stroke="#72452e" strokeWidth={2} />
        <line x1={0} y1={536} x2={1080} y2={536} stroke={AP6_COLORS.highlight} strokeWidth={4} opacity={0.7} />

        {Array.from({length:38},(_,i)=><path key={i} d={`M${i*30-26} 493l22 -22 27 1 -19 21Z`} fill={i%2?"#76503a":"#a4774c"}/>)}
        <path d="M0 1280H1080L790 1325H0Z" fill="#72452e" opacity=".16"/>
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

      <Worker pose="build" top={672} height={658} />
      {/* Lencana Rasulullah ﷺ bersabda */}
      <div
        style={{
          position: "absolute",
          top: 608,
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
      {/* Sinar cahaya lembut dari arah kanan (mewakili keberadaan Rasulullah ﷺ tanpa penggambaran) */}
      <EmissiveBloomOrb x={980} y={880} radius={130} color="#FFE49E" intensity={0.45 * badgeSpring + 0.15} />
      <VolumetricLightShafts id="p6-s02-rays" tone="amber" originX={960} originY={200} intensity={0.18} />
      <FlowWindWisps tone="gold" count={22} opacity={0.44} areaTop={480} areaHeight={820} />
      <ProceduralGrainOverlay opacity={0.04} />
    </AbsoluteFill>
  );
};


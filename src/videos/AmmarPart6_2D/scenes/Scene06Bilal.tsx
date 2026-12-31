import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanonicalCharacter } from "../components/CanonicalCharacter";
import { BrokenChain } from "../components/EditorialProps";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 06 — Bersama Bilal & Kaum Anshar Full Layar (63.30 -> 71.00s, 231 frames).
 * Tanpa kertas lucek & tanpa bingkai kartu.
 * Memakai 3 aset SVG kanonis: bilal.svg, ammar.svg, dan umayyah-bin-khalaf.svg.
 */
export const Scene06Bilal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  const breakProgress = interpolate(frame, [88, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });

  const tagSpring = spring({
    frame: frame - 115,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const horizonY = 1235;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #C7DCD5 0%, #E0ECE7 28%, #F4EBD7 64.2%, #D8C19B 64.4%, #C5AA81 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Latar vektor full-bleed 1080×1920 tanpa kertas lucek */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <circle cx={540} cy={835} r={340} fill="#FAF0CF" opacity={0.62} />
        <circle cx={540} cy={835} r={220} fill="#FCECC0" opacity={0.55} />

        {/* Lengkung gerbang arsitektur */}
        <path
          d={`M 54 ${horizonY} L 54 680 Q 54 345 540 345 Q 1026 345 1026 680 L 1026 ${horizonY}`}
          fill="none"
          stroke={AP6_COLORS.accent}
          strokeWidth={4}
          opacity={0.22}
        />
        <path
          d={`M 88 ${horizonY} L 88 690 Q 88 380 540 380 Q 992 380 992 690 L 992 ${horizonY}`}
          fill="none"
          stroke={AP6_COLORS.highlight}
          strokeWidth={2.5}
          opacity={0.38}
        />

        {/* Barisan tombak & perisai Anshar */}
        {[120, 200, 285, 795, 880, 960].map((sx, idx) => (
          <g key={sx} opacity={0.35}>
            <line
              x1={sx}
              y1={horizonY - 2}
              x2={sx + (idx % 2 === 0 ? -7 : 7)}
              y2={560 + (idx % 3) * 44}
              stroke={AP6_COLORS.accent}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <polygon
              points={`${sx + (idx % 2 === 0 ? -7 : 7)},${528 + (idx % 3) * 44} ${sx - 12},${576 + (idx % 3) * 44} ${sx + 12},${576 + (idx % 3) * 44}`}
              fill={AP6_COLORS.accent}
            />
            {idx % 2 === 1 && (
              <ellipse
                cx={sx}
                cy={horizonY - 80}
                rx={28}
                ry={42}
                fill={AP6_COLORS.clay}
                opacity={0.68}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
            )}
          </g>
        ))}

        {/* Lantai ubin batu datar full-width */}
        <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#D4BD96" />
        <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke={AP6_COLORS.text} strokeWidth={3} />
        {[150, 345, 540, 735, 930].map((tx) => (
          <line
            key={tx}
            x1={tx}
            y1={horizonY}
            x2={tx + (tx - 540) * 0.65}
            y2={1920}
            stroke={AP6_COLORS.robeBrown}
            strokeWidth={2}
            opacity={0.22}
          />
        ))}
        {[1365, 1530, 1720].map((ty) => (
          <line key={ty} x1={0} y1={ty} x2={1080} y2={ty} stroke={AP6_COLORS.robeBrown} strokeWidth={1.8} opacity={0.18} />
        ))}
      </svg>

      {/* Header & judul atas */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.bilal.number}
        sceneLabel={AP6_SCENES.bilal.label}
        sceneStartFrame={AP6_SCENES.bilal.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 14}px)`,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: AP6_COLORS.accent,
            }}
          >
            Persaudaraan di Medan Badar
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.title,
              fontWeight: 700,
              color: AP6_COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Ammar, Bilal &amp;{" "}
            <span style={{ color: AP6_COLORS.clay }}>Kaum Anshar</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Rantai penindasan Makkah terpecah */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <BrokenChain breakProgress={breakProgress} width={440} />
      </div>

      {/* Bilal bin Rabah (aset kanonis bilal.svg) */}
      <div style={{ position: "absolute", left: 118, bottom: 685 }}>
        <CanonicalCharacter
          id="bilal"
          height={540}
          flipX={1}
          bobY={Math.sin(frame * 0.08) * 3.5}
          tiltDeg={Math.sin(frame * 0.09) * 1.4}
        />
        <div
          style={{
            textAlign: "center",
            marginTop: 10,
            fontFamily: AP6_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            color: AP6_COLORS.clayDark,
          }}
        >
          Bilal bin Rabah
        </div>
      </div>

      {/* Ammar bin Yasir (aset kanonis ammar.svg — menghadap ke Bilal) */}
      <div style={{ position: "absolute", right: 118, bottom: 685 }}>
        <CanonicalCharacter
          id="ammar"
          height={540}
          flipX={1}
          bobY={Math.sin(frame * 0.08 + 1.4) * 3.5}
          tiltDeg={Math.sin(frame * 0.09 + 1.2) * 1.4}
        />
        <div
          style={{
            textAlign: "center",
            marginTop: 10,
            fontFamily: AP6_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            color: AP6_COLORS.accent,
          }}
        >
          Ammar bin Yasir
        </div>
      </div>

      {/* Kartu penutup adegan dengan potret kanonis umayyah-bin-khalaf.svg */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 145,
          padding: "16px 26px",
          borderRadius: 20,
          backgroundColor: "rgba(253, 252, 249, 0.96)",
          border: `2.5px solid ${AP6_COLORS.highlight}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: tagSpring,
          transform: `translateY(${(1 - tagSpring) * 14}px)`,
        }}
      >
        {/* Potret kanonis Umayyah bin Khalaf */}
        <div
          style={{
            width: 118,
            height: 150,
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "rgba(92, 54, 58, 0.12)",
            border: `1.5px solid ${AP6_COLORS.borderStrong}`,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <CanonicalCharacter
            id="umayyah-bin-khalaf"
            height={142}
            tiltDeg={interpolate(breakProgress, [0, 1], [0, -8])}
            opacity={interpolate(breakProgress, [0, 1], [1, 0.72])}
            filter={breakProgress > 0.45 ? "grayscale(0.45)" : undefined}
            showShadow={false}
          />
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: AP6_COLORS.highlightText,
            }}
          >
            Tuntasnya Dendam Lama
          </span>
          <span
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 36,
              fontWeight: 700,
              color: AP6_COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Umayyah bin Khalaf Gugur
          </span>
        </div>

        <svg width={56} height={56} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
          <circle cx={26} cy={26} r={23} fill={AP6_COLORS.accent} />
          <path d="M 15 27 L 23 35 L 38 19" fill="none" stroke="#FFFDF8" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

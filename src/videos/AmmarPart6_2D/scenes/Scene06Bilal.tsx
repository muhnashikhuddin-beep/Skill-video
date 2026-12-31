import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Companion2D } from "../components/Companion2D";
import { BrokenChain } from "../components/EditorialProps";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
  AP6_TOTAL_SCENES,
} from "../theme";

/**
 * Scene 06 — Bersama Bilal & Kaum Anshar (63.30 -> 71.00s, 231 frames).
 * Tampilan FULL LAYAR (1080×1920) tanpa latar kertas lucek dan tanpa bingkai kartu,
 * menutupi penuh lapisan Background di bawahnya.
 */
export const Scene06Bilal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const globalFrame = AP6_SCENES.bilal.from + frame;
  const progress = Math.min(1, Math.max(0, globalFrame / durationInFrames));

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const fadeOut = interpolate(
    frame,
    [
      Math.max(0, AP6_SCENES.bilal.durationInFrames - 10),
      AP6_SCENES.bilal.durationInFrames,
    ],
    [1, 0.92],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: AP6_MOTION.easeOut,
    }
  );

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  // Rantai patah tepat saat "menuntaskan dendam lama terhadap Umayyah bin Khalaf" (~66.20s -> local ~87f)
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

  const blinkAmmar = frame % 92 >= 84 && frame % 92 <= 88 ? 1 : 0;
  const blinkBilal = frame % 108 >= 100 && frame % 108 <= 104 ? 1 : 0;

  // Titik horizon lantai batu (full-width 1080×1920)
  const horizonY = 1230;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #C7DCD5 0%, #E0ECE7 28%, #F4EBD7 64%, #D8C19B 64.1%, #C5AA81 100%)",
        overflow: "hidden",
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* Latar vektor full-bleed 1080×1920 tanpa kertas lucek */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {/* Cahaya matahari hangat menembus lengkung tengah */}
        <circle cx={540} cy={835} r={340} fill="#FAF0CF" opacity={0.62} />
        <circle cx={540} cy={835} r={220} fill="#FCECC0" opacity={0.55} />

        {/* Lengkung gerbang arsitektur megah setinggi layar */}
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

        {/* Siluet tombak & perisai Anshar mengapit kiri & kanan */}
        {[125, 210, 300, 780, 870, 955].map((sx, idx) => (
          <g key={sx} opacity={0.38}>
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
                opacity={0.7}
                stroke={AP6_COLORS.text}
                strokeWidth={2.2}
              />
            )}
          </g>
        ))}

        {/* Lantai ubin batu datar full-width */}
        <rect
          x={0}
          y={horizonY}
          width={1080}
          height={1920 - horizonY}
          fill="#D4BD96"
        />
        <line
          x1={0}
          y1={horizonY}
          x2={1080}
          y2={horizonY}
          stroke={AP6_COLORS.text}
          strokeWidth={3}
        />
        {/* Garis perspektif ubin batu */}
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
        {[1360, 1525, 1715].map((ty) => (
          <line
            key={ty}
            x1={0}
            y1={ty}
            x2={1080}
            y2={ty}
            stroke={AP6_COLORS.robeBrown}
            strokeWidth={1.8}
            opacity={0.18}
          />
        ))}
      </svg>

      {/* Header minimal & judul di dalam safe zone atas */}
      <div
        style={{
          position: "absolute",
          top: AP6_SAFE_ZONE.top,
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.13em",
              textTransform: "uppercase",
              color: AP6_COLORS.accent,
            }}
          >
            Ammar bin Yasir · Part 6 — {AP6_SCENES.bilal.label}
          </span>
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.label,
              fontWeight: 600,
              color: AP6_COLORS.textSecondary,
            }}
          >
            <span style={{ color: AP6_COLORS.text }}>
              {AP6_SCENES.bilal.number}
            </span>
            <span style={{ color: AP6_COLORS.borderStrong }}> / </span>
            {AP6_TOTAL_SCENES}
          </span>
        </div>

        <div
          style={{
            width: "100%",
            height: 3,
            backgroundColor: "rgba(30, 29, 27, 0.14)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: AP6_COLORS.accent,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: `${progress * 100}%`,
              top: 0,
              width: 12,
              height: "100%",
              backgroundColor: AP6_COLORS.highlight,
              transform: "translateX(-100%)",
            }}
          />
        </div>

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
      </div>

      {/* Rantai penindasan Makkah terpecah di tengah lengkung atas */}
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

      {/* Bilal bin Rabah (kiri, ukuran hero full-screen) */}
      <div style={{ position: "absolute", left: 105, bottom: 650 }}>
        <Companion2D
          role="bilal"
          pose="stand-dignified"
          cycleRad={frame * 0.08}
          blink={blinkBilal}
          headTiltDeg={
            Math.sin(frame * 0.09) * 3.5 + (breakProgress > 0.6 ? 4 : 0)
          }
          width={345}
        />
        <div
          style={{
            textAlign: "center",
            marginTop: 8,
            fontFamily: AP6_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            color: AP6_COLORS.clayDark,
          }}
        >
          Bilal bin Rabah
        </div>
      </div>

      {/* Ammar bin Yasir (kanan, menghadap & mengangguk ke arah Bilal) */}
      <div style={{ position: "absolute", right: 105, bottom: 650 }}>
        <Companion2D
          role="ammar"
          pose="stand-dignified"
          cycleRad={frame * 0.08 + 1.4}
          blink={blinkAmmar}
          headTiltDeg={
            Math.sin(frame * 0.09 + 1.1) * 3.5 + (breakProgress > 0.6 ? 4 : 0)
          }
          facing={-1}
          width={345}
        />
        <div
          style={{
            textAlign: "center",
            marginTop: 8,
            fontFamily: AP6_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            color: AP6_COLORS.accent,
          }}
        >
          Ammar bin Yasir
        </div>
      </div>

      {/* Kartu penutup adegan di lantai batu, tepat di atas safe zone subtitle */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 150,
          padding: "22px 30px",
          borderRadius: 18,
          backgroundColor: "rgba(253, 252, 249, 0.94)",
          border: `2px solid ${AP6_COLORS.highlight}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: tagSpring,
          transform: `translateY(${(1 - tagSpring) * 14}px)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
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
            }}
          >
            Umayyah bin Khalaf Gugur
          </span>
        </div>

        <svg width={56} height={56} viewBox="0 0 52 52">
          <circle cx={26} cy={26} r={23} fill={AP6_COLORS.accent} />
          <path
            d="M 15 27 L 23 35 L 38 19"
            fill="none"
            stroke="#FFFDF8"
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

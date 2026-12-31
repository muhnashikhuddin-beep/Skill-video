import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { BrokenChain, DesertHorizon } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 06 — Bersama Bilal & Kaum Anshar (63.30 -> 71.00s, 231 frames).
 * Dua sahabat mantan korban siksaan Makkah (Ammar & Bilal) berdiri berdampingan
 * saat rantai penindasan patah sebagai simbol berakhirnya Umayyah bin Khalaf.
 */
export const Scene06Bilal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.bilal.number}
      sceneLabel={AP6_SCENES.bilal.label}
      sceneStartFrame={AP6_SCENES.bilal.from}
      sceneDurationInFrames={AP6_SCENES.bilal.durationInFrames}
      align="space-between"
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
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

      {/* Panggung 2 sahabat berdampingan + siluet tombak Anshar */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 555,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #F3EEE2 0%, #ECE2CD 68%, #DFCEAF 100%)",
          marginTop: 14,
        }}
      >
        {/* Siluet tombak/barisan Anshar di latar jauh */}
        <svg
          width={920}
          height={555}
          viewBox="0 0 920 555"
          style={{ position: "absolute", inset: 0 }}
        >
          {[135, 225, 315, 610, 695, 785].map((sx, idx) => (
            <g key={sx} opacity={0.28}>
              <line
                x1={sx}
                y1={420}
                x2={sx + (idx % 2 === 0 ? -4 : 4)}
                y2={135 + (idx % 3) * 20}
                stroke={AP6_COLORS.accent}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <polygon
                points={`${sx + (idx % 2 === 0 ? -4 : 4)},${118 + (idx % 3) * 20} ${sx - 7},${145 + (idx % 3) * 20} ${sx + 7},${145 + (idx % 3) * 20}`}
                fill={AP6_COLORS.accent}
              />
            </g>
          ))}
        </svg>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <DesertHorizon scrollX={0} height={170} />
        </div>

        {/* Bilal bin Rabah (kiri) */}
        <div style={{ position: "absolute", left: 155, bottom: 48 }}>
          <Companion2D
            role="bilal"
            pose="stand-dignified"
            cycleRad={frame * 0.07}
            blink={blinkBilal}
            width={255}
          />
          <div
            style={{
              textAlign: "center",
              marginTop: -6,
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              color: AP6_COLORS.clayDark,
            }}
          >
            Bilal bin Rabah
          </div>
        </div>

        {/* Ammar bin Yasir (kanan, menghadap Bilal) */}
        <div style={{ position: "absolute", right: 155, bottom: 48 }}>
          <Companion2D
            role="ammar"
            pose="stand-dignified"
            cycleRad={frame * 0.07 + 1.2}
            blink={blinkAmmar}
            facing={-1}
            width={255}
          />
          <div
            style={{
              textAlign: "center",
              marginTop: -6,
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              color: AP6_COLORS.accent,
            }}
          >
            Ammar bin Yasir
          </div>
        </div>

        {/* Rantai penindasan Makkah terpecah di bagian atas tengah */}
        <div
          style={{
            position: "absolute",
            top: 46,
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          <BrokenChain breakProgress={breakProgress} width={350} />
        </div>
      </div>

      {/* Kartu penutup adegan */}
      <div
        style={{
          marginTop: 18,
          padding: "20px 28px",
          borderRadius: 16,
          backgroundColor: AP6_COLORS.surface,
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
              fontSize: 21,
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
              fontSize: 34,
              fontWeight: 700,
              color: AP6_COLORS.text,
            }}
          >
            Umayyah bin Khalaf Gugur
          </span>
        </div>

        <svg width={52} height={52} viewBox="0 0 52 52">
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
    </SceneFrame>
  );
};

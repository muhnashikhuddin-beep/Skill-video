import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { BrokenChain } from "../components/EditorialProps";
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

      {/* Panggung 2 sahabat berdampingan + lengkung kemenangan & barisan Anshar */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 555,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #E2EAE6 0%, #EFE8D8 60%, #DFCEB0 100%)",
          marginTop: 14,
        }}
      >
        {/* Bingkai lengkung arsitektur editorial + barisan perisai & tombak Anshar */}
        <svg
          width={920}
          height={555}
          viewBox="0 0 920 555"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Lengkung gerbang lembut */}
          <path
            d="M 46 555 L 46 210 Q 46 42 460 42 Q 874 42 874 210 L 874 555"
            fill="none"
            stroke={AP6_COLORS.accent}
            strokeWidth={3}
            opacity={0.22}
          />
          {/* Cahaya matahari hangat menembus tengah */}
          <circle cx={460} cy={220} r={195} fill="#F9EBC3" opacity={0.45} />

          {/* Siluet tombak & perisai Anshar */}
          {[100, 175, 255, 665, 745, 820].map((sx, idx) => (
            <g key={sx} opacity={0.34}>
              <line
                x1={sx}
                y1={430}
                x2={sx + (idx % 2 === 0 ? -5 : 5)}
                y2={132 + (idx % 3) * 22}
                stroke={AP6_COLORS.accent}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <polygon
                points={`${sx + (idx % 2 === 0 ? -5 : 5)},${112 + (idx % 3) * 22} ${sx - 8},${142 + (idx % 3) * 22} ${sx + 8},${142 + (idx % 3) * 22}`}
                fill={AP6_COLORS.accent}
              />
              {idx % 2 === 1 && (
                <ellipse
                  cx={sx}
                  cy={395}
                  rx={20}
                  ry={28}
                  fill={AP6_COLORS.clay}
                  opacity={0.65}
                  stroke={AP6_COLORS.text}
                  strokeWidth={1.6}
                />
              )}
            </g>
          ))}

          {/* Lantai ubin batu datar */}
          <rect x={0} y={448} width={920} height={107} fill="#D5C09D" />
          <line x1={0} y1={448} x2={920} y2={448} stroke={AP6_COLORS.text} strokeWidth={2.4} />
          {[180, 360, 560, 740].map((tx) => (
            <line key={tx} x1={tx} y1={448} x2={tx + (tx - 460) * 0.25} y2={555} stroke={AP6_COLORS.robeBrown} strokeWidth={1.5} opacity={0.28} />
          ))}
        </svg>

        {/* Bilal bin Rabah (kiri, mengangguk ringan ke arah Ammar) */}
        <div style={{ position: "absolute", left: 148, bottom: 48 }}>
          <Companion2D
            role="bilal"
            pose="stand-dignified"
            cycleRad={frame * 0.08}
            blink={blinkBilal}
            headTiltDeg={Math.sin(frame * 0.09) * 3.5 + (breakProgress > 0.6 ? 4 : 0)}
            width={265}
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

        {/* Ammar bin Yasir (kanan, menghadap & mengangguk ke arah Bilal) */}
        <div style={{ position: "absolute", right: 148, bottom: 48 }}>
          <Companion2D
            role="ammar"
            pose="stand-dignified"
            cycleRad={frame * 0.08 + 1.4}
            blink={blinkAmmar}
            headTiltDeg={Math.sin(frame * 0.09 + 1.1) * 3.5 + (breakProgress > 0.6 ? 4 : 0)}
            facing={-1}
            width={265}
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

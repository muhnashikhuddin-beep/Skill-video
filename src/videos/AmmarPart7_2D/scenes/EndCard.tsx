import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../Background";
import {
  AP7_COLORS,
  AP7_FONTS,
  AP7_MOTION,
  AP7_REFERENCE_KITABS,
  AP7_SCENES,
} from "../theme";

/**
 * Kartu penutup TAMAT untuk akhir seri Ammar bin Yasir (Part 1–7).
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });

  const contentSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: AP7_MOTION.springCalm,
  });

  const totalDur = AP7_SCENES.endCard.durationInFrames;
  const fadeOut = interpolate(frame, [Math.max(0, totalDur - 14), totalDur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <Background />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "200px 96px 310px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          transform: `translateY(${(1 - contentSpring) * 18}px)`,
        }}
      >
        <span
          style={{
            fontFamily: AP7_FONTS.sans,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: AP7_COLORS.highlightText,
            marginBottom: 22,
          }}
        >
          Ammar bin Yasir · Part 1–7
        </span>

        <h2
          style={{
            margin: 0,
            fontFamily: AP7_FONTS.serif,
            fontSize: 82,
            fontWeight: 700,
            color: AP7_COLORS.text,
            lineHeight: 1.1,
          }}
        >
          Tamat
        </h2>

        <p
          style={{
            margin: "24px 0 0",
            fontFamily: AP7_FONTS.sans,
            fontSize: 36,
            fontWeight: 500,
            lineHeight: 1.42,
            color: AP7_COLORS.accent,
            maxWidth: 740,
          }}
        >
          Semoga kisah keteguhan keluarga Yasir
          <br />
          terus hidup di hati kita
        </p>

        <div
          style={{
            width: 224,
            height: 2.5,
            backgroundColor: AP7_COLORS.highlight,
            margin: "48px 0 42px",
          }}
        />

        <span
          style={{
            fontFamily: AP7_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: AP7_COLORS.textSecondary,
            marginBottom: 26,
          }}
        >
          KITAB SUMBER RUJUKAN
        </span>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            alignItems: "center",
          }}
        >
          {AP7_REFERENCE_KITABS.map((kitab) => (
            <div
              key={kitab.title}
              style={{
                fontFamily: AP7_FONTS.sans,
                fontSize: 32,
                lineHeight: 1.32,
                color: AP7_COLORS.text,
              }}
            >
              <strong style={{ fontWeight: 700 }}>{kitab.title}</strong>
              <span style={{ color: AP7_COLORS.textSecondary }}>
                {" "}
                — {kitab.author}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../Background";
import {
  AP6_COLORS,
  AP6_FONTS,
  AP6_MOTION,
  AP6_REFERENCE_KITABS,
  AP6_SCENES,
} from "../theme";

/**
 * Kartu penutup Bersambung gaya editorial 2D (selaras dengan gaya kertas krem & rujukan Seri Ammar).
 * Crossfade masuk halus 12 frame, lalu bertahan ~2,45 detik setelah audio selesai.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const contentSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: AP6_MOTION.springCalm,
  });

  const totalDur = AP6_SCENES.endCard.durationInFrames;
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
        {/* Label seri */}
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: AP6_COLORS.highlightText,
            marginBottom: 22,
          }}
        >
          Ammar bin Yasir · Part 6
        </span>

        {/* Judul Bersambung */}
        <h2
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: 82,
            fontWeight: 700,
            color: AP6_COLORS.text,
            lineHeight: 1.1,
          }}
        >
          Bersambung…
        </h2>

        {/* Ajakan lanjutan */}
        <p
          style={{
            margin: "24px 0 0",
            fontFamily: AP6_FONTS.sans,
            fontSize: 38,
            fontWeight: 500,
            lineHeight: 1.42,
            color: AP6_COLORS.accent,
            maxWidth: 740,
          }}
        >
          Simpan video ini &amp; saksikan
          <br />
          akhirnya di <strong style={{ fontWeight: 800 }}>Part 7</strong>
        </p>

        {/* Garis pemisah emas */}
        <div
          style={{
            width: 224,
            height: 2.5,
            backgroundColor: AP6_COLORS.highlight,
            margin: "48px 0 42px",
          }}
        />

        {/* Daftar kitab rujukan */}
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: AP6_COLORS.textSecondary,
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
          {AP6_REFERENCE_KITABS.map((kitab) => (
            <div
              key={kitab.title}
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: 32,
                lineHeight: 1.32,
                color: AP6_COLORS.text,
              }}
            >
              <strong style={{ fontWeight: 700 }}>{kitab.title}</strong>
              <span style={{ color: AP6_COLORS.textSecondary }}>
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

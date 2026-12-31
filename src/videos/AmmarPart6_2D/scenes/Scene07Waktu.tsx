import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MilkBowl } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_ARABIC_STYLE,
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 07 — Puluhan Tahun Berlalu & Misteri Seteguk Susu (71.00 -> 77.67s, 200 frames).
 */
export const Scene07Waktu: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const yearValue = Math.round(
    interpolate(frame, [0, 72], [2, 37], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: AP6_MOTION.easeInOut,
    })
  );

  const bowlSpring = spring({
    frame: frame - 54,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const questionSpring = spring({
    frame: frame - 82, // ~73.40s ("Kapan ramalan seteguk susu itu menjadi nyata?")
    fps,
    config: AP6_MOTION.springCalm,
  });

  const progress = interpolate(frame, [0, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ripplePhase = (frame / fps) * 0.7;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.waktu.number}
      sceneLabel={AP6_SCENES.waktu.label}
      sceneStartFrame={AP6_SCENES.waktu.from}
      sceneDurationInFrames={AP6_SCENES.waktu.durationInFrames}
      align="space-between"
    >
      {/* Counter Hijriah 2 H -> 37 H */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          paddingTop: 10,
        }}
      >
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.kicker,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: AP6_COLORS.highlightText,
          }}
        >
          Puluhan Tahun Berlalu
        </span>

        {/* Garis waktu Hijriah animasi */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 92,
              fontWeight: 700,
              color: AP6_COLORS.accent,
              lineHeight: 1,
            }}
          >
            {yearValue} H
          </div>

          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 99,
              backgroundColor: AP6_COLORS.border,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: "100%",
                backgroundColor: AP6_COLORS.highlight,
              }}
            />
          </div>

          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 600,
              color: AP6_COLORS.textSecondary,
            }}
          >
            <span>2 H · Perang Badar</span>
            <span>37 H · Menjelang Akhir</span>
          </div>
        </div>
      </div>

      {/* Mangkuk susu bercahaya di tengah */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          opacity: bowlSpring,
          transform: `scale(${0.86 + bowlSpring * 0.14})`,
        }}
      >
        <MilkBowl size={320} ripplePhase={ripplePhase} glowOpacity={0.78} />
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 44,
            fontWeight: 700,
            color: AP6_COLORS.highlightText,
          }}
        >
          شَرْبَةٌ مِنْ لَبَنٍ
        </div>
      </div>

      {/* Kartu pertanyaan penggantung menuju Part 7 */}
      <div
        style={{
          padding: "28px 34px",
          borderRadius: 22,
          backgroundColor: AP6_COLORS.surface,
          border: `2.5px solid ${AP6_COLORS.accent}`,
          textAlign: "center",
          opacity: questionSpring,
          transform: `translateY(${(1 - questionSpring) * 18}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: 40,
            fontWeight: 700,
            lineHeight: 1.28,
            color: AP6_COLORS.text,
          }}
        >
          Kapan ramalan <span style={{ color: AP6_COLORS.accent }}>seteguk susu</span>{" "}
          itu menjadi nyata?
        </p>
      </div>
    </SceneFrame>
  );
};

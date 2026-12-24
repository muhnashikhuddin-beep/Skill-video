import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EclipseSun, PrayerRugIcon, SlideLayout } from "../components";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

/**
 * Adegan 1 — Hook (00:00 – 00:06 | Frame 0 – 180).
 * Voiceover: "Saat gerhana matahari terjadi, tahukah kamu bagaimana tata cara shalatnya yang benar?"
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame,
    fps,
    config: MOTION.springCalm,
  });

  const badgeOpacity = interpolate(frame, [16, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  // Gerhana mulai menutup matahari secara tenang selama adegan Hook
  const coverage = interpolate(frame, [8, 155], [0.08, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeInOutCubic,
  });

  const rayRotation = interpolate(frame, [0, SCENES.hook.durationInFrames], [0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rugProgress = interpolate(frame, [40, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const questionProgress = interpolate(frame, [66, 96], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const rugTranslateY = interpolate(rugProgress, [0, 1], [36, 0]);

  return (
    <SlideLayout
      sceneNumber={SCENES.hook.number}
      sceneStartFrame={SCENES.hook.from}
      sceneDurationInFrames={SCENES.hook.durationInFrames}
      align="space-between"
    >
      {/* Judul Hook */}
      <div
        style={{
          marginTop: 24,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            padding: "12px 28px",
            borderRadius: 999,
            backgroundColor: COLORS.accentSoft,
            color: COLORS.accent,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semibold,
            lineHeight: 1.1,
            opacity: badgeOpacity,
          }}
        >
          Mazhab Syafi&apos;i
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: FONT_SIZES.hookTitle,
            fontWeight: FONT_WEIGHTS.bold,
            lineHeight: LINE_HEIGHTS.title,
            color: COLORS.textPrimary,
            letterSpacing: "-0.02em",
          }}
        >
          Saat gerhana matahari terjadi,{" "}
          <span style={{ color: COLORS.accent }}>bagaimana shalatnya?</span>
        </h1>
      </div>

      {/* Ilustrasi utama: matahari mulai tertutup bulan + ikon sajadah */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 56,
        }}
      >
        <EclipseSun
          size={490}
          coverage={coverage}
          raysProgress={1}
          rayRotationDeg={rayRotation}
        />

        <div
          style={{
            transform: `translateY(${rugTranslateY}px)`,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <PrayerRugIcon
            size={210}
            progress={rugProgress}
            showQuestionMark
            questionProgress={questionProgress}
          />
        </div>
      </div>
    </SlideLayout>
  );
};

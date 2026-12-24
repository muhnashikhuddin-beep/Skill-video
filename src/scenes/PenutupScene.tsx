import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EclipseSun, SlideLayout } from "../components";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

/**
 * Adegan 6 — Penutup (00:54 – 01:00 | Frame 1.620 – 1.800).
 * Voiceover: "Simpan panduan singkat ini agar kita siap menghidupkan sunnah saat gerhana matahari berikutnya."
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const PenutupScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: MOTION.springCalm,
  });

  // Bayangan bulan mundur sehingga matahari kembali bersinar penuh (injila')
  const coverage = interpolate(frame, [0, 96], [0.46, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const raysProgress = interpolate(frame, [10, 88], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const rayRotation = interpolate(frame, [0, SCENES.penutup.durationInFrames], [0, 26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pillOpacity = interpolate(frame, [50, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  return (
    <SlideLayout
      sceneNumber={SCENES.penutup.number}
      sceneStartFrame={SCENES.penutup.from}
      sceneDurationInFrames={SCENES.penutup.durationInFrames}
      align="center"
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 64,
          width: "100%",
          textAlign: "center",
        }}
      >
        <EclipseSun
          size={480}
          coverage={coverage}
          raysProgress={raysProgress}
          rayCount={16}
          rayRotationDeg={rayRotation}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 36,
            transform: `translateY(${interpolate(textSpring, [0, 1], [32, 0])}px)`,
            opacity: textSpring,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: FONT_SIZES.hookTitle,
              fontWeight: FONT_WEIGHTS.bold,
              lineHeight: LINE_HEIGHTS.title,
              color: COLORS.textPrimary,
              letterSpacing: "-0.02em",
            }}
          >
            Siap Amalkan Saat <span style={{ color: COLORS.accent }}>Gerhana</span>
          </h2>

          <div
            style={{
              padding: "18px 40px",
              borderRadius: 999,
              backgroundColor: COLORS.surface,
              border: `2px solid ${COLORS.borderLight}`,
              boxShadow: "0 10px 28px rgba(30, 41, 59, 0.05)",
              fontSize: FONT_SIZES.bodyCompact,
              fontWeight: FONT_WEIGHTS.semibold,
              color: COLORS.accent,
              opacity: pillOpacity,
            }}
          >
            Sunnah • Berjamaah • Khusyuk
          </div>
        </div>
      </div>
    </SlideLayout>
  );
};

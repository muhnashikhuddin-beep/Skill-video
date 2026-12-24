import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CheckCircleIcon, SlideLayout, SoundWaveIcon } from "../components";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

interface ReminderPoint {
  id: string;
  label: string;
  emphasis?: string;
  hasSoundWave?: boolean;
  startFrame: number;
}

const REMINDER_POINTS: ReminderPoint[] = [
  {
    id: "niat",
    label: "1. Niat",
    emphasis: "Kusufisy-Syams",
    startFrame: 26,
  },
  {
    id: "sirr",
    label: "2. Bacaan",
    emphasis: "Sirr (pelan)",
    hasSoundWave: true,
    startFrame: 88,
  },
  {
    id: "khutbah",
    label: "3. Disunnahkan",
    emphasis: "2 Khutbah",
    startFrame: 152,
  },
];

/**
 * Adegan 5 — Ketentuan Penting (00:46 – 00:54 | Frame 1.380 – 1.620).
 * Voiceover: "Jangan lupa niat khusus shalat gerhana matahari. Karena dikerjakan siang hari,
 * bacaannya disunnahkan pelan atau sirr, lalu ditutup dengan dua khutbah."
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const KetentuanPentingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: MOTION.springCalm,
  });

  const wavePhase = frame * 0.16;

  return (
    <SlideLayout
      sceneNumber={SCENES.ketentuanPenting.number}
      sceneStartFrame={SCENES.ketentuanPenting.from}
      sceneDurationInFrames={SCENES.ketentuanPenting.durationInFrames}
      align="space-between"
    >
      {/* Judul */}
      <div
        style={{
          marginTop: 24,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [28, 0])}px)`,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: FONT_SIZES.title,
            fontWeight: FONT_WEIGHTS.bold,
            lineHeight: LINE_HEIGHTS.title,
            color: COLORS.textPrimary,
            letterSpacing: "-0.02em",
          }}
        >
          Wajib <span style={{ color: COLORS.accent }}>Diingat:</span>
        </h2>
      </div>

      {/* 3 poin ceklis biru berurutan */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 44,
          flex: 1,
          justifyContent: "center",
        }}
      >
        {REMINDER_POINTS.map((point) => {
          const itemProgress = interpolate(
            frame,
            [point.startFrame, point.startFrame + 30],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          const checkProgress = interpolate(
            frame,
            [point.startFrame + 8, point.startFrame + 36],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          return (
            <div
              key={point.id}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 28,
                padding: "44px 40px",
                border: `2px solid ${COLORS.borderLight}`,
                boxShadow: "0 10px 28px rgba(30, 41, 59, 0.05)",
                display: "flex",
                alignItems: "center",
                gap: 32,
                opacity: itemProgress,
                transform: `translateY(${interpolate(itemProgress, [0, 1], [28, 0])}px)`,
              }}
            >
              <CheckCircleIcon size={68} progress={checkProgress} />

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: FONT_SIZES.body,
                    fontWeight: FONT_WEIGHTS.medium,
                    color: COLORS.textSecondary,
                    lineHeight: 1.2,
                  }}
                >
                  {point.label}
                </span>
                {point.emphasis && (
                  <span
                    style={{
                      fontSize: FONT_SIZES.bodyLarge,
                      fontWeight: FONT_WEIGHTS.bold,
                      color: COLORS.textPrimary,
                      lineHeight: 1.25,
                    }}
                  >
                    {point.emphasis}
                  </span>
                )}
              </div>

              {point.hasSoundWave && (
                <SoundWaveIcon
                  size={68}
                  color={COLORS.accent}
                  phase={wavePhase}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Ruang bawah bersih untuk menjaga keseimbangan safe zone */}
      <div style={{ height: 48 }} />
    </SlideLayout>
  );
};

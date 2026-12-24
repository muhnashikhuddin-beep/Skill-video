import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PrayerPostureIcon, SlideLayout, type PrayerPosture } from "../components";
import {
  COLORS,
  FONTS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

interface MovementStep {
  id: string;
  posture: PrayerPosture;
  label: string;
  highlight: boolean;
  startFrame: number;
}

const MOVEMENT_STEPS: MovementStep[] = [
  {
    id: "berdiri-1",
    posture: "berdiri",
    label: "Berdiri 1 (Fatihah)",
    highlight: true,
    startFrame: 42,
  },
  {
    id: "rukuk-1",
    posture: "rukuk",
    label: "Rukuk 1",
    highlight: true,
    startFrame: 102,
  },
  {
    id: "itidal",
    posture: "itidal",
    label: "I'tidal",
    highlight: false,
    startFrame: 162,
  },
  {
    id: "berdiri-2",
    posture: "berdiri",
    label: "Berdiri 2 (Fatihah lagi)",
    highlight: true,
    startFrame: 222,
  },
  {
    id: "rukuk-2",
    posture: "rukuk",
    label: "Rukuk 2",
    highlight: true,
    startFrame: 290,
  },
  {
    id: "sujud",
    posture: "sujud",
    label: "Sujud 2×",
    highlight: false,
    startFrame: 350,
  },
];

/**
 * Adegan 3 — Struktur Utama 1 Rakaat (00:18 – 00:34 | Frame 540 – 1.020).
 * Voiceover: "Berbeda dari shalat biasa, shalat gerhana dikerjakan dua rakaat dengan dua kali berdiri
 * dan dua kali rukuk di setiap rakaat. Setelah rukuk pertama, kita berdiri membaca Al-Fatihah lagi,
 * lalu rukuk kedua, baru sujud dua kali."
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const StrukturRakaatScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: MOTION.springCalm,
  });

  return (
    <SlideLayout
      sceneNumber={SCENES.strukturRakaat.number}
      sceneStartFrame={SCENES.strukturRakaat.from}
      sceneDurationInFrames={SCENES.strukturRakaat.durationInFrames}
      align="space-between"
    >
      {/* Judul & ringkasan struktur */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 20,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [26, 0])}px)`,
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
          2 Rakaat, <span style={{ color: COLORS.accent }}>Beda Gerakan!</span>
        </h2>

        <div
          style={{
            alignSelf: "flex-start",
            padding: "12px 28px",
            borderRadius: 999,
            backgroundColor: COLORS.accentSoft,
            color: COLORS.accent,
            fontSize: FONT_SIZES.bodyCompact,
            fontWeight: FONT_WEIGHTS.semibold,
            lineHeight: 1.2,
          }}
        >
          1 Rakaat = 2 Berdiri + 2 Rukuk
        </div>
      </div>

      {/* Diagram alur vertikal bertahap */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 0,
          width: "100%",
          marginTop: 20,
          marginBottom: 8,
        }}
      >
        {MOVEMENT_STEPS.map((step, index) => {
          const itemProgress = interpolate(
            frame,
            [step.startFrame, step.startFrame + 28],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          const isLast = index === MOVEMENT_STEPS.length - 1;
          const connectorProgress = interpolate(
            frame,
            [step.startFrame + 18, step.startFrame + 42],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          return (
            <React.Fragment key={step.id}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                  padding: "20px 32px",
                  borderRadius: 24,
                  backgroundColor: step.highlight
                    ? COLORS.surface
                    : COLORS.surfaceSubtle,
                  border: `2.5px solid ${
                    step.highlight ? COLORS.accent : COLORS.borderLight
                  }`,
                  boxShadow: step.highlight
                    ? "0 8px 24px rgba(37, 99, 235, 0.08)"
                    : "none",
                  opacity: itemProgress,
                  transform: `translateX(${interpolate(itemProgress, [0, 1], [-24, 0])}px)`,
                }}
              >
                <PrayerPostureIcon
                  posture={step.posture}
                  size={84}
                  color={step.highlight ? COLORS.accent : COLORS.textPrimary}
                />

                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <span
                    style={{
                      fontSize: FONT_SIZES.body,
                      fontWeight: step.highlight
                        ? FONT_WEIGHTS.bold
                        : FONT_WEIGHTS.medium,
                      color: COLORS.textPrimary,
                      lineHeight: 1.2,
                    }}
                  >
                    {step.label}
                  </span>

                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: FONT_SIZES.label,
                      fontWeight: FONT_WEIGHTS.semibold,
                      color: step.highlight
                        ? COLORS.accent
                        : COLORS.textSecondary,
                    }}
                  >
                    0{index + 1}
                  </span>
                </div>
              </div>

              {!isLast && (
                <div
                  style={{
                    height: 36,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 72,
                    opacity: connectorProgress,
                  }}
                >
                  <svg width={24} height={34} viewBox="0 0 24 34">
                    <line
                      x1={12}
                      y1={0}
                      x2={12}
                      y2={24}
                      stroke={COLORS.accent}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <polyline
                      points="4,18 12,28 20,18"
                      fill="none"
                      stroke={COLORS.accent}
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </SlideLayout>
  );
};

import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DurationBar, SlideLayout } from "../components";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

interface TierItem {
  id: string;
  title: string;
  description: string;
  durationLabel: string;
  ratio: number;
  color: string;
  highlight: boolean;
  startFrame: number;
}

const TIER_ITEMS: TierItem[] = [
  {
    id: "minimal",
    title: "Minimal",
    description: "2 rakaat biasa",
    durationLabel: "Pendek",
    ratio: 0.34,
    color: COLORS.textSecondary,
    highlight: false,
    startFrame: 42,
  },
  {
    id: "menengah",
    title: "Menengah",
    description: "2 rukuk/rakaat",
    durationLabel: "Sedang",
    ratio: 0.66,
    color: COLORS.accent,
    highlight: false,
    startFrame: 120,
  },
  {
    id: "sempurna",
    title: "Sempurna",
    description: "Bacaan panjang",
    durationLabel: "Panjang",
    ratio: 0.96,
    color: COLORS.sun,
    highlight: true,
    startFrame: 198,
  },
];

/**
 * Adegan 4 — 3 Tingkatan Bacaan (00:34 – 00:46 | Frame 1.020 – 1.380).
 * Voiceover: "Menurut kitab Nihayatuz Zain, ada tiga tingkatan: minimal dua rakaat biasa,
 * menengah dengan dua rukuk per rakaat, dan paling sempurna dengan bacaan surat serta tasbih
 * yang dipanjangkan."
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const TingkatanBacaanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: MOTION.springCalm,
  });

  const sourceOpacity = interpolate(frame, [245, 285], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  return (
    <SlideLayout
      sceneNumber={SCENES.tingkatanBacaan.number}
      sceneStartFrame={SCENES.tingkatanBacaan.from}
      sceneDurationInFrames={SCENES.tingkatanBacaan.durationInFrames}
      align="space-between"
    >
      {/* Judul */}
      <div
        style={{
          marginTop: 20,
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
          3 <span style={{ color: COLORS.accent }}>Tingkatan</span>
        </h2>
      </div>

      {/* 3 kartu bertumpuk stagger dari kiri ke kanan */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 44,
          flex: 1,
          justifyContent: "center",
        }}
      >
        {TIER_ITEMS.map((tier) => {
          const cardProgress = interpolate(
            frame,
            [tier.startFrame, tier.startFrame + 36],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          const barProgress = interpolate(
            frame,
            [tier.startFrame + 18, tier.startFrame + 66],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MOTION.easeOutCubic,
            },
          );

          return (
            <div
              key={tier.id}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 28,
                padding: "40px 44px",
                border: `2.5px solid ${
                  tier.highlight ? COLORS.accent : COLORS.borderLight
                }`,
                boxShadow: tier.highlight
                  ? "0 16px 36px rgba(37, 99, 235, 0.1)"
                  : "0 8px 24px rgba(30, 41, 59, 0.05)",
                display: "flex",
                flexDirection: "column",
                gap: 24,
                opacity: cardProgress,
                transform: `translateX(${interpolate(cardProgress, [0, 1], [-56, 0])}px)`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 24,
                }}
              >
                <span
                  style={{
                    fontSize: FONT_SIZES.bodyLarge,
                    fontWeight: FONT_WEIGHTS.bold,
                    color: COLORS.textPrimary,
                  }}
                >
                  {tier.title}
                </span>

                <span
                  style={{
                    fontSize: FONT_SIZES.label,
                    fontWeight: FONT_WEIGHTS.semibold,
                    color: tier.color,
                  }}
                >
                  {tier.durationLabel}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: FONT_SIZES.body,
                  fontWeight: FONT_WEIGHTS.regular,
                  color: COLORS.textSecondary,
                  lineHeight: 1.25,
                }}
              >
                {tier.description}
              </p>

              <DurationBar
                ratio={tier.ratio}
                progress={barProgress}
                color={tier.color}
              />
            </div>
          );
        })}
      </div>

      {/* Label sumber rujukan kitab */}
      <div
        style={{
          paddingTop: 24,
          borderTop: `2px solid ${COLORS.borderLight}`,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.medium,
          color: COLORS.textSecondary,
          fontStyle: "italic",
          opacity: sourceOpacity,
        }}
      >
        Nihayatuz Zain
      </div>
    </SlideLayout>
  );
};

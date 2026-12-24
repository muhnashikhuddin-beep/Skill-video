import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SlideLayout } from "../components";
import {
  ARABIC_TEXT_STYLE,
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  MOTION,
  SCENES,
} from "../config/theme";

/**
 * Adegan 2 — Hukum & Dalil (00:06 – 00:18 | Frame 180 – 540).
 * Voiceover: "Shalat gerhana matahari hukumnya sunnah muakkadah dan dianjurkan berjamaah.
 * Rasulullah memerintahkan kita berdoa, bertakbir, shalat, dan bersedekah.
 * Waktunya sejak gerhana dimulai hingga matahari terang kembali."
 *
 * TODO: sync audio (public/audio/voiceover.mp3 belum tersedia; estimasi ~2,5 kata/detik).
 */
export const HukumDalilScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: MOTION.springCalm,
  });

  const cardProgress = interpolate(frame, [28, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const badge1Progress = interpolate(frame, [165, 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const arrowProgress = interpolate(frame, [198, 226], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  const badge2Progress = interpolate(frame, [215, 250], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION.easeOutCubic,
  });

  return (
    <SlideLayout
      sceneNumber={SCENES.hukumDalil.number}
      sceneStartFrame={SCENES.hukumDalil.from}
      sceneDurationInFrames={SCENES.hukumDalil.durationInFrames}
      align="space-between"
    >
      {/* Judul & ringkasan hukum */}
      <div
        style={{
          marginTop: 12,
          display: "flex",
          flexDirection: "column",
          gap: 24,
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
          Sunnah <span style={{ color: COLORS.accent }}>Muakkadah</span>
        </h2>

        <p
          style={{
            margin: 0,
            fontSize: FONT_SIZES.body,
            fontWeight: FONT_WEIGHTS.medium,
            lineHeight: LINE_HEIGHTS.body,
            color: COLORS.textSecondary,
          }}
        >
          Berjamaah di masjid • Tidak diqadha.
        </p>
      </div>

      {/* Kartu putih kutipan hadis */}
      <div
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: 32,
          padding: "56px 48px",
          border: `2px solid ${COLORS.borderLight}`,
          boxShadow: "0 16px 40px rgba(30, 41, 59, 0.06)",
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: cardProgress,
          transform: `translateY(${interpolate(cardProgress, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            width: 80,
            height: 8,
            borderRadius: 999,
            backgroundColor: COLORS.accent,
            alignSelf: "center",
          }}
        />

        <p
          lang="ar"
          dir={ARABIC_TEXT_STYLE.direction}
          style={{
            margin: 0,
            ...ARABIC_TEXT_STYLE,
            fontSize: FONT_SIZES.arabicQuote,
            fontWeight: FONT_WEIGHTS.bold,
            color: COLORS.textPrimary,
            textAlign: "center",
          }}
        >
          «فَادْعُوا اللَّهَ وَكَبِّرُوا وَصَلُّوا وَتَصَدَّقُوا»
        </p>

        <p
          style={{
            margin: 0,
            fontSize: FONT_SIZES.bodyCompact,
            fontWeight: FONT_WEIGHTS.regular,
            lineHeight: LINE_HEIGHTS.body,
            color: COLORS.textSecondary,
            textAlign: "center",
          }}
        >
          &ldquo;Berdoalah, bertakbirlah, shalatlah, dan bersedekahlah.&rdquo;
        </p>

        <div
          style={{
            paddingTop: 20,
            borderTop: `2px solid ${COLORS.borderLight}`,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semibold,
            color: COLORS.accent,
            textAlign: "center",
            fontStyle: "italic",
          }}
        >
          HR. Bukhari &amp; Muslim
        </div>
      </div>

      {/* 2 Badge rentang waktu pelaksanaan */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "24px 36px",
            borderRadius: 24,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.borderLight}`,
            textAlign: "center",
            fontSize: FONT_SIZES.bodyCompact,
            fontWeight: FONT_WEIGHTS.semibold,
            color: COLORS.textPrimary,
            opacity: badge1Progress,
            transform: `translateY(${interpolate(badge1Progress, [0, 1], [20, 0])}px)`,
          }}
        >
          Awal Gerhana
        </div>

        {/* Panah vertikal penghubung SVG */}
        <svg
          width={48}
          height={48}
          viewBox="0 0 48 48"
          style={{ opacity: arrowProgress }}
        >
          <line
            x1={24}
            y1={4}
            x2={24}
            y2={36}
            stroke={COLORS.accent}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <polyline
            points="12,26 24,40 36,26"
            fill="none"
            stroke={COLORS.accent}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div
          style={{
            width: "100%",
            padding: "24px 36px",
            borderRadius: 24,
            backgroundColor: COLORS.accentSoft,
            border: `2px solid ${COLORS.accent}`,
            textAlign: "center",
            fontSize: FONT_SIZES.bodyCompact,
            fontWeight: FONT_WEIGHTS.bold,
            color: COLORS.accent,
            opacity: badge2Progress,
            transform: `translateY(${interpolate(badge2Progress, [0, 1], [20, 0])}px)`,
          }}
        >
          Terang Kembali (Injila&apos;)
        </div>
      </div>
    </SlideLayout>
  );
};

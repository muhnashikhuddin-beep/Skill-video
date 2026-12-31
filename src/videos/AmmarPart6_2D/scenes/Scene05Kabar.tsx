import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { DesertHorizon } from "../components/EditorialProps";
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
 * Scene 05 — Kabar untuk Ammar (50.80 -> 63.30s, 375 frames).
 * Adab visual: tidak menggambarkan sosok Rasulullah ﷺ. Cahaya fajar hangat
 * menerangi Ammar yang perlahan menengadah tenang saat lafaz Arab tampil.
 */
export const Scene05Kabar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  // Local 168 = 56.40s ("قَتَلَ اللَّهُ قَاتِلَ أُمِّكَ")
  const quoteSpring = spring({
    frame: frame - 162,
    fps,
    config: AP6_MOTION.springCalm,
  });
  const lookUpProgress = interpolate(frame, [150, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });
  // Local 256 = 59.35s ("Artinya: Allah telah membunuh pembunuh ibumu")
  const transSpring = spring({
    frame: frame - 252,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const blink = (frame >= 70 && frame <= 74) || (frame >= 245 && frame <= 249) ? 1 : 0;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.kabar.number}
      sceneLabel={AP6_SCENES.kabar.label}
      sceneStartFrame={AP6_SCENES.kabar.from}
      sceneDurationInFrames={AP6_SCENES.kabar.durationInFrames}
      align="space-between"
    >
      {/* Judul atas */}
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
            color: AP6_COLORS.highlightText,
          }}
        >
          Kabar dari Nabi{" "}
          <span style={{ fontFamily: AP6_FONTS.arabic, fontSize: "1.3em" }}>ﷺ</span>{" "}
          · Seusai Badar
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
          Balasan untuk <span style={{ color: AP6_COLORS.accent }}>Ibunda Sumayyah</span>
        </h2>
      </div>

      {/* Panggung Ammar menengadah ke arah cahaya fajar */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 495,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #EFE9DB 0%, #F4E9D0 60%, #E5D4B2 100%)",
          marginTop: 18,
        }}
      >
        {/* Sinar fajar lembut di belakang Ammar */}
        <svg
          width={920}
          height={495}
          viewBox="0 0 920 495"
          style={{ position: "absolute", inset: 0 }}
        >
          <circle
            cx={640}
            cy={165}
            r={185}
            fill="#F6E0AA"
            opacity={0.22 + lookUpProgress * 0.34}
          />
          <circle
            cx={640}
            cy={165}
            r={110}
            fill="#F4D37C"
            opacity={0.18 + lookUpProgress * 0.28}
          />
          {/* Simbol pelepah daun / kenangan lembut terangkat */}
          {lookUpProgress > 0.1 && (
            <g
              transform={`translate(640 ${200 - lookUpProgress * 55})`}
              opacity={lookUpProgress * 0.65}
            >
              <path
                d="M 0 38 Q -6 -10 18 -46"
                fill="none"
                stroke={AP6_COLORS.accent}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <path
                d="M 1 12 Q -22 2 -30 -16 Q -10 -12 3 2"
                fill={AP6_COLORS.accent}
                opacity={0.8}
              />
              <path
                d="M 8 -14 Q 32 -20 40 -36 Q 20 -34 7 -20"
                fill={AP6_COLORS.accent}
                opacity={0.8}
              />
            </g>
          )}
        </svg>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <DesertHorizon scrollX={0} height={155} />
        </div>

        <div
          style={{
            position: "absolute",
            left: 165,
            bottom: 18,
          }}
        >
          <Companion2D
            role="ammar"
            pose="look-up"
            cycleRad={frame * 0.08}
            blink={blink}
            lookUpProgress={lookUpProgress}
            width={275}
          />
        </div>
      </div>

      {/* Kartu Kutipan Arab RTL satu baris */}
      <div
        style={{
          marginTop: 22,
          padding: "32px 30px",
          borderRadius: 22,
          backgroundColor: AP6_COLORS.surface,
          border: `2px solid ${AP6_COLORS.highlight}`,
          textAlign: "center",
          opacity: quoteSpring,
          transform: `translateY(${(1 - quoteSpring) * 18}px)`,
        }}
      >
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 66,
            fontWeight: 700,
            color: AP6_COLORS.text,
            lineHeight: 1.75,
          }}
        >
          قَتَلَ اللَّهُ قَاتِلَ أُمِّكَ
        </div>

        <div
          style={{
            marginTop: 10,
            fontFamily: AP6_FONTS.sans,
            fontSize: 22,
            color: AP6_COLORS.textSecondary,
          }}
        >
          Ath-Thabaqat al-Kubra (Ibnu Sa‘ad) · Al-Isti‘ab · Al-Isabah
        </div>

        {transSpring > 0.02 && (
          <div
            style={{
              marginTop: 16,
              paddingTop: 14,
              borderTop: `1.5px solid ${AP6_COLORS.border}`,
              fontFamily: AP6_FONTS.serif,
              fontSize: 32,
              fontStyle: "italic",
              color: AP6_COLORS.accent,
              opacity: transSpring,
            }}
          >
            “Allah telah membunuh pembunuh ibumu.”
          </div>
        )}
      </div>
    </SceneFrame>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MilkBowl } from "../components/EditorialProps";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_ARABIC_STYLE,
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 07 — Puluhan Tahun Berlalu Full Layar (71.00 -> 77.67s, 200 frames).
 * Tanpa background kertas lucek: atmosfer langit emas-sage penuh 1080×1920.
 */
export const Scene07Waktu: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const yearValue = Math.round(
    interpolate(frame, [0, 72], [2, 37], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: AP6_MOTION.easeInOut,
    })
  );

  const bowlSpring = spring({
    frame: frame - 52,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const questionSpring = spring({
    frame: frame - 82,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const progress = interpolate(frame, [0, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ripplePhase = (frame / fps) * 0.7;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #1E3730 0%, #2C5246 42%, #D7BF8E 82%, #EFE2C5 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Lingkaran cahaya & bukit gurun lembut full-width */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <circle cx={540} cy={980} r={390} fill="#F7E3AC" opacity={0.14 + bowlSpring * 0.16} />
        <circle cx={540} cy={980} r={250} fill="#F7E3AC" opacity={0.18 + bowlSpring * 0.22} />
        {/* Bukit jauh */}
        <path
          d="M 0 1440 Q 260 1320 560 1390 T 1080 1350 L 1080 1920 L 0 1920 Z"
          fill="#CBB07E"
          opacity={0.55}
        />
      </svg>

      <FullScreenHeader
        sceneNumber={AP6_SCENES.waktu.number}
        sceneLabel={AP6_SCENES.waktu.label}
        sceneStartFrame={AP6_SCENES.waktu.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 58,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#F5DC97",
            }}
          >
            Puluhan Tahun Berlalu
          </span>
          <div
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 122,
              fontWeight: 700,
              color: "#FFF9EC",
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
              backgroundColor: "rgba(255, 249, 236, 0.22)",
              overflow: "hidden",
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
              fontSize: 23,
              fontWeight: 600,
              color: "rgba(255, 249, 236, 0.82)",
            }}
          >
            <span>2 H · Perang Badar</span>
            <span>37 H · Menjelang Akhir</span>
          </div>
        </div>
      </FullScreenHeader>

      {/* Mangkuk susu bercahaya di tengah layar */}
      <div
        style={{
          position: "absolute",
          top: 760,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          opacity: bowlSpring,
          transform: `scale(${0.86 + bowlSpring * 0.14})`,
        }}
      >
        <MilkBowl size={390} ripplePhase={ripplePhase} glowOpacity={0.86} />
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 56,
            fontWeight: 700,
            color: "#FFF9EC",
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.35)",
          }}
        >
          شَرْبَةٌ مِنْ لَبَنٍ
        </div>
      </div>

      {/* Kartu pertanyaan penggantung */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 85,
          padding: "30px 34px",
          borderRadius: 22,
          backgroundColor: "rgba(253, 252, 249, 0.96)",
          border: `2.5px solid ${AP6_COLORS.highlight}`,
          textAlign: "center",
          opacity: questionSpring,
          transform: `translateY(${(1 - questionSpring) * 18}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.28,
            color: AP6_COLORS.text,
          }}
        >
          Kapan ramalan{" "}
          <span style={{ color: AP6_COLORS.accent }}>seteguk susu</span> itu
          menjadi nyata?
        </p>
      </div>
    </AbsoluteFill>
  );
};

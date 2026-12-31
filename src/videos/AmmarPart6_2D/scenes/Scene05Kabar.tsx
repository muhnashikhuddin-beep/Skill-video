import { Hejaz } from "./Hejaz";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Worker } from "./Scene06Bilal";
import {
  EmissiveBloomOrb,
  FlowWindWisps,
  FractalBranchTree,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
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
 * Scene 05 — Kabar untuk Ammar Full Layar (50.80 -> 63.30s, 375 frames).
 * Tanpa background kertas lucek: suasana fajar perkemahan Badar penuh 1080×1920,
 * Ammar menghadap pembicara di luar bingkai sebelah kanan.
 * Adab: tidak menggambarkan sosok Rasulullah ﷺ.
 */
export const Scene05Kabar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  const quoteSpring = spring({
    frame: frame - 162,
    fps,
    config: AP6_MOTION.springCalm,
  });
  const transSpring = spring({
    frame: frame - 252,
    fps,
    config: AP6_MOTION.springCalm,
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #21342D 0%, #445749 32%, #C9A978 66%, #E2C591 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      <Hejaz place="camp"/>
      {/* Header & judul atas */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.kabar.number}
        sceneLabel={AP6_SCENES.kabar.label}
        sceneStartFrame={AP6_SCENES.kabar.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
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
              color: "#F5DE9D",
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
              color: "#FFF9EC",
              lineHeight: 1.15,
            }}
          >
            Balasan untuk{" "}
            <span style={{ color: "#F4D37C" }}>Ibunda Sumayyah</span>
          </h2>
        </div>
      </FullScreenHeader>

      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <FractalBranchTree x={84} y={1080} scale={1.12} seed={6} opacity={0.76} />
        <FractalBranchTree x={1000} y={1100} scale={1.0} seed={15} opacity={0.7} />
      </svg>
      <EmissiveBloomOrb x={980} y={780} radius={130} color="#FFE49E" intensity={0.48} />
      <VolumetricLightShafts id="p6-s05-rays" tone="amber" originX={960} originY={180} intensity={0.2} />
      <FlowWindWisps tone="gold" count={22} opacity={0.46} areaTop={460} areaHeight={860} />
      <ProceduralGrainOverlay opacity={0.045} />
      <Worker pose="listen" top={452} height={724} left={201} />
      {/* Kartu Kutipan Arab RTL satu baris */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 90,
          padding: "36px 34px",
          borderRadius: 24,
          backgroundColor: "rgba(253, 252, 249, 0.96)",
          border: `2.5px solid ${AP6_COLORS.highlight}`,
          textAlign: "center",
          opacity: quoteSpring,
          transform: `translateY(${(1 - quoteSpring) * 18}px)`,
        }}
      >
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 70,
            fontWeight: 700,
            color: AP6_COLORS.text,
            lineHeight: 1.72,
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
              fontSize: 34,
              fontStyle: "italic",
              color: AP6_COLORS.accent,
              opacity: transSpring,
            }}
          >
            “Allah telah membunuh pembunuh ibumu.”
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};


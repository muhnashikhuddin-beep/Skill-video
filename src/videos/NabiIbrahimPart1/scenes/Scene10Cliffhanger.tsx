import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterRig } from "../../AmmarPart7_2D/components/CharacterRig";
import { CHARACTER_PRESETS } from "../../AmmarPart7_2D/components/characterPresets";
import {
  EmissiveBloomOrb,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 10 — Tantangan Sains Modern & Cliffhanger Part 2 (161.40 -> 173.70s, 369f).
 */
export const Scene10Cliffhanger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.cliffhanger.startSec + frame / fps;

  const camera = {
    azimuth: interpolate(frame, [0, 369], [-20, 14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    elevation: 8,
  };

  const sCard = spring({
    frame: Math.max(0, Math.round((absSec - 166.4) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const sPart2 = spring({
    frame: Math.max(0, Math.round((absSec - 172.0) * fps)),
    fps,
    config: NIB1_MOTION.springSnappy,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FireLandscape mood="modern" flameIntensity={0.2} />
      <VolumetricLightShafts
        id="nib1-s10-rays"
        tone="moonlight"
        originX={540}
        originY={180}
        intensity={0.24}
      />
      <EmissiveBloomOrb
        x={540}
        y={820}
        radius={240}
        color="#7ED9FF"
        intensity={0.35}
      />

      <CharacterRig
        preset={CHARACTER_PRESETS.scholar_19c}
        mode="idle_spear"
        windStrength={0.4}
        headingDeg={-40}
        camera={camera}
        width={1080}
        height={700}
        top={650}
        left={170}
      />

      <ProceduralGrainOverlay opacity={0.04} />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.cliffhanger.number}
        sceneLabel={NIB1_SCENES.cliffhanger.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.sans,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: NIB1_COLORS.coolCyan,
          }}
        >
          Tapi Tunggu Dulu...
        </div>
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 44,
            fontWeight: 700,
            color: "#FFF9EE",
            lineHeight: 1.28,
            textShadow: "0 4px 16px rgba(0,0,0,0.85)",
          }}
        >
          Bagaimana Jika Argumen Itu Dibawa ke Zaman Sekarang?
        </div>

        {absSec >= 166.4 && (
          <div
            style={{
              padding: "22px 26px",
              borderRadius: 18,
              backgroundColor: "rgba(14, 26, 44, 0.88)",
              border: "1.5px solid rgba(126, 217, 255, 0.45)",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 26,
              fontWeight: 600,
              color: "#E3F4FF",
              lineHeight: 1.45,
              opacity: sCard,
            }}
          >
            Fisikawan &amp; kimiawan modern bisa membalas contoh kunang-kunang
            (bioluminesensi) dan gerak partikel!
          </div>
        )}

        {absSec >= 172.0 && (
          <div
            style={{
              alignSelf: "flex-start",
              padding: "14px 28px",
              borderRadius: 999,
              backgroundColor: NIB1_COLORS.flameGold,
              color: "#1E1E1E",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 28,
              fontWeight: 800,
              opacity: sPart2,
              transform: `scale(${0.92 + 0.08 * sPart2})`,
            }}
          >
            Lanjut Bahas di Part 2 →
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

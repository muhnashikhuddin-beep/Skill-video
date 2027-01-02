import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { CharacterRig } from "../../AmmarPart7_2D/components/CharacterRig";
import { CHARACTER_PRESETS } from "../../AmmarPart7_2D/components/characterPresets";
import {
  EmissiveBloomOrb,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 02 — Nabi Ibrahim AS Selamat di Lautan Api (12.60 -> 19.80s, 216f).
 * Adab: Nabi Ibrahim ditampilkan bermartabat dari arah belakang/serong jauh (headingDeg 155°)
 * dikelilingi cahaya emas & zona sejuk di tengah lautan api.
 */
export const Scene02IbrahimFire: React.FC = () => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, NIB1_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const camera = {
    azimuth: -18 + frame * 0.12,
    elevation: 10,
  };

  const camZoom = interpolate(frame, [0, 216], [1.0, 1.12], {
    easing: NIB1_MOTION.easeInOut,
  });

  // Langkah tenang keluar dari lautan api
  const walkX = interpolate(frame, [0, 216], [-30, 75], {
    easing: NIB1_MOTION.easeOut,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          transformOrigin: "540px 1020px",
          transform: `scale(${camZoom})`,
        }}
      >
        <FireLandscape mood="sanctuary" flameIntensity={0.95} />

        {/* Cahaya perlindungan ilahi (emas & sejuk) di sekitar Nabi Ibrahim */}
        <EmissiveBloomOrb
          x={540 + walkX * 0.6}
          y={980}
          radius={260}
          color="#9CE4FF"
          intensity={0.55}
        />
        <EmissiveBloomOrb
          x={540 + walkX * 0.6}
          y={960}
          radius={180}
          color="#FFE39E"
          intensity={0.48}
        />

        <VolumetricLightShafts
          id="nib1-s02-rays"
          tone="amber"
          originX={540}
          originY={180}
          intensity={0.26}
        />

        {/* Sosok Nabi Ibrahim AS melangkah tenang (tampak belakang-serong bermartabat) */}
        <CharacterRig
          preset={CHARACTER_PRESETS.ibrahim_prophet}
          mode="walk"
          windStrength={0.75}
          headingDeg={145}
          camera={camera}
          width={1080}
          height={700}
          top={650}
          left={walkX}
        />

        <FlowWindWisps tone="gold" count={10} />
        <ProceduralGrainOverlay opacity={0.04} />
      </AbsoluteFill>

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.ibrahimFire.number}
        sceneLabel={NIB1_SCENES.ibrahimFire.label}
        tone="dark"
      />

      {/* Keterangan Editorial Singkat */}
      <div
        style={{
          position: "absolute",
          top: 205,
          left: 80,
          right: 80,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 48,
            fontWeight: 700,
            color: "#FFF9EE",
            lineHeight: 1.25,
            textShadow: "0 4px 16px rgba(0,0,0,0.85)",
          }}
        >
          Keluar dengan{" "}
          <span style={{ color: NIB1_COLORS.coolCyan }}>Selamat</span>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: NIB1_FONTS.sans,
            fontSize: 25,
            fontWeight: 600,
            color: "#D8EBF5",
          }}
        >
          Tanpa luka bakar sedikit pun di tengah lautan api
        </div>
      </div>
    </AbsoluteFill>
  );
};

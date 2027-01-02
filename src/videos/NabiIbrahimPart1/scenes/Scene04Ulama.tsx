import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CharacterRig } from "../../AmmarPart7_2D/components/CharacterRig";
import { CHARACTER_PRESETS } from "../../AmmarPart7_2D/components/characterPresets";
import {
  EmissiveBloomOrb,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_MOTION,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 04 — Syaikh Husain al-Jisr & Kitab Al-Hushun Al-Hamidiyah (36.80 -> 51.20s, 432f).
 * - 36.80..44.40s: Syaikh Husain al-Jisr berjalan masuk ke ruang kajian abad ke-19.
 * - 44.40..51.20s: Berdiri tenang; di 47.8s sampul kitab cover_husun.jpg muncul dengan bingkai emas.
 */
export const Scene04Ulama: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.ulama.startSec + frame / fps;

  const isWalking = absSec < 44.4;
  const camera = {
    azimuth: interpolate(frame, [0, 432], [-28, -14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    elevation: 6,
  };

  const charLeft = isWalking
    ? interpolate(absSec, [36.8, 44.4], [-340, -140], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: NIB1_MOTION.easeOut,
      })
    : -140;

  const bookSpring = spring({
    frame: Math.max(0, Math.round((absSec - 47.6) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FireLandscape mood="study" flameIntensity={0.2} />
      <VolumetricLightShafts
        id="nib1-s04-rays"
        tone="amber"
        originX={820}
        originY={200}
        intensity={0.2}
      />
      <EmissiveBloomOrb
        x={760}
        y={860}
        radius={240}
        color="#F4C477"
        intensity={0.35}
      />

      <CharacterRig
        preset={CHARACTER_PRESETS.husain_al_jisr}
        mode={isWalking ? "walk" : "idle_spear"}
        windStrength={0.25}
        headingDeg={65}
        camera={camera}
        width={1080}
        height={700}
        top={650}
        left={charLeft}
      />

      <ProceduralGrainOverlay opacity={0.04} />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.ulama.number}
        sceneLabel={NIB1_SCENES.ulama.label}
        tone="dark"
      />

      {/* Kartu Ulama & Tahun */}
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 80,
          right: 80,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.sans,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: NIB1_COLORS.flameGold,
          }}
        >
          Akhir Abad ke-19 (1888 M)
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: NIB1_FONTS.serif,
            fontSize: 50,
            fontWeight: 700,
            color: "#FFF7E8",
            textShadow: "0 4px 16px rgba(0,0,0,0.8)",
          }}
        >
          Syaikh Husain al-Jisr
        </div>
      </div>

      {/* Sampul Kitab Al-Hushun Al-Hamidiyah muncul saat 47.6s */}
      {absSec >= 47.6 && (
        <div
          style={{
            position: "absolute",
            right: 88,
            top: 470,
            width: 340,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: bookSpring,
            transform: `translateY(${(1 - bookSpring) * 28}px) scale(${0.92 + 0.08 * bookSpring})`,
          }}
        >
          <div
            style={{
              width: 300,
              height: 430,
              borderRadius: 14,
              overflow: "hidden",
              border: `3.5px solid ${NIB1_COLORS.gold}`,
              boxShadow: "0 24px 50px rgba(0,0,0,0.65)",
              backgroundColor: "#241914",
            }}
          >
            <Img
              src={staticFile(NIB1_KITAB_ASSETS.coverHusun)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(14,22,33,0.88)",
              border: `1.5px solid ${NIB1_COLORS.gold}`,
              fontFamily: NIB1_FONTS.serif,
              fontSize: 25,
              fontWeight: 700,
              color: "#FFF6E5",
              textAlign: "center",
            }}
          >
            Al-Hushun Al-Hamidiyah
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

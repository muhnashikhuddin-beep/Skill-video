import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CharacterRig } from "../../AmmarPart7_2D/components/CharacterRig";
import { CHARACTER_PRESETS } from "../../AmmarPart7_2D/components/characterPresets";
import {
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 06 — Penolakan Kaum Materialis (88.20 -> 101.20s, 390f).
 * Pemikir materialis berargumen kaku: Tubuh + Oksigen + Partikel Panas = Pasti Terbakar.
 */
export const Scene06Materialis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.materialis.startSec + frame / fps;

  const camera = {
    azimuth: interpolate(frame, [0, 390], [26, 12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    elevation: 7,
  };

  const sCard = spring({
    frame: Math.max(0, Math.round((absSec - 91.0) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const showOksigen = absSec >= 96.3;
  const showPanas = absSec >= 97.3;
  const showPasti = absSec >= 98.4;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FireLandscape mood="night" flameIntensity={0.25} />
      <VolumetricLightShafts
        id="nib1-s06-rays"
        tone="moonlight"
        originX={240}
        originY={200}
        intensity={0.18}
      />

      <CharacterRig
        preset={CHARACTER_PRESETS.scholar_19c}
        mode="idle_spear"
        windStrength={0.2}
        headingDeg={-55}
        camera={camera}
        width={1080}
        height={700}
        top={650}
        left={210}
      />

      <ProceduralGrainOverlay opacity={0.04} />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.materialis.number}
        sceneLabel={NIB1_SCENES.materialis.label}
        tone="dark"
      />

      {/* Papan Klaim Materialis */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 80,
          right: 80,
          padding: "30px 32px",
          borderRadius: 24,
          backgroundColor: "rgba(18, 28, 40, 0.88)",
          border: "2px solid rgba(255, 140, 82, 0.55)",
          boxShadow: "0 20px 44px rgba(0,0,0,0.5)",
          opacity: sCard,
          transform: `translateY(${(1 - sCard) * 18}px)`,
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.sans,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#FF9F68",
          }}
        >
          Klaim Kaum Materialis
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: NIB1_FONTS.serif,
            fontSize: 38,
            fontWeight: 700,
            color: "#FFF8EB",
            lineHeight: 1.3,
          }}
        >
          Menolak Mukjizat Secara Mutlak
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
          }}
        >
          <span
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              backgroundColor: "rgba(255,255,255,0.1)",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 25,
              fontWeight: 700,
              color: "#FFF",
            }}
          >
            Tubuh Manusia
          </span>
          {showOksigen && (
            <span
              style={{
                padding: "10px 18px",
                borderRadius: 12,
                backgroundColor: "rgba(255,123,41,0.22)",
                border: "1px solid #FF7B29",
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                fontWeight: 700,
                color: "#FFD4A8",
              }}
            >
              + Oksigen
            </span>
          )}
          {showPanas && (
            <span
              style={{
                padding: "10px 18px",
                borderRadius: 12,
                backgroundColor: "rgba(255,123,41,0.22)",
                border: "1px solid #FF7B29",
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                fontWeight: 700,
                color: "#FFD4A8",
              }}
            >
              + Partikel Panas
            </span>
          )}
        </div>

        {showPasti && (
          <div
            style={{
              marginTop: 20,
              padding: "16px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(184, 93, 67, 0.28)",
              borderLeft: `6px solid ${NIB1_COLORS.ember}`,
              fontFamily: NIB1_FONTS.sans,
              fontSize: 28,
              fontWeight: 800,
              color: "#FFE39E",
            }}
          >
            = Pasti Terbakar (Tanpa Tawar-Menawar)
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

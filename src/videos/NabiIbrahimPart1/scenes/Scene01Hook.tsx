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
  EmissiveBloomOrb,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 01 — Hook: Ujian Api & Logika Manusia (0.00 -> 12.60s, 378f).
 * Phase 1 (0..174f / 0.00..5.80s): Sentuhan api kompor/lentera -> refleks menarik tangan (2.48s).
 * Phase 2 (174..378f / 5.80..12.60s): Kobaran api unggun raksasa + siluet logika manusia.
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.hook.startSec + frame / fps;

  const isPhase2 = absSec >= 5.8;
  const camera = isPhase2
    ? { azimuth: -24 + (frame - 174) * 0.14, elevation: 14 }
    : { azimuth: 32 - frame * 0.08, elevation: 6 };

  const camZoom = isPhase2
    ? interpolate(frame, [174, 378], [1.0, 1.14], { easing: NIB1_MOTION.easeInOut })
    : interpolate(frame, [0, 174], [1.18, 1.06], { easing: NIB1_MOTION.easeOut });

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  // Refleks menjauh saat menyentuh api di 2.48s
  const flinchOffset = absSec >= 2.48 ? interpolate(absSec, [2.48, 3.2], [0, -45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "540px 1040px",
          transform: `scale(${camZoom})`,
        }}
      >
        <FireLandscape
          mood={isPhase2 ? "bonfire" : "study"}
          flameIntensity={isPhase2 ? 1.15 : 0.4}
        />

        <VolumetricLightShafts
          id="nib1-s01-rays"
          tone="amber"
          originX={540}
          originY={480}
          intensity={isPhase2 ? 0.28 : 0.18}
        />

        {!isPhase2 ? (
          <>
            {/* Nyala api kecil (kompor/tungku) di kanan */}
            <EmissiveBloomOrb
              x={680}
              y={1040}
              radius={130}
              color="#FF8C2B"
              intensity={0.78}
            />
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <rect x={630} y={1085} width={100} height={265} rx={12} fill="#2A2421" />
              <rect x={615} y={1075} width={130} height={20} rx={8} fill="#463E39" />
              <path
                d={`M660,1075 Q675,${1015 + Math.sin(frame * 0.28) * 10} 680,990 Q695,${1020 - Math.sin(frame * 0.25) * 8} 700,1075 Z`}
                fill="#FF7B29"
              />
              <path
                d={`M670,1075 Q680,${1035 + Math.cos(frame * 0.3) * 6} 682,1018 Q690,1040 692,1075 Z`}
                fill="#FFE082"
              />
            </svg>

            <CharacterRig
              preset={CHARACTER_PRESETS.young_male}
              mode="idle_spear"
              windStrength={0.3}
              headingDeg={75}
              camera={camera}
              width={1080}
              height={700}
              top={650}
              left={-120 + flinchOffset}
            />
          </>
        ) : (
          <>
            <EmissiveBloomOrb
              x={540}
              y={1120}
              radius={340}
              color="#FF6B1A"
              intensity={0.82}
            />
            <CharacterRig
              preset={CHARACTER_PRESETS.scholar_19c}
              mode="idle_spear"
              windStrength={1.3}
              headingDeg={35}
              camera={camera}
              width={1080}
              height={700}
              top={650}
              left={-230}
            />
          </>
        )}

        <FlowWindWisps tone="gold" count={8} />
        <ProceduralGrainOverlay opacity={0.045} />
      </AbsoluteFill>

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.hook.number}
        sceneLabel={NIB1_SCENES.hook.label}
        tone="dark"
      />

      {/* Judul Hook terkunci di atas */}
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 80,
          right: 80,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 18}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.2,
            color: "#FFF6E5",
            textShadow: "0 4px 18px rgba(0,0,0,0.85)",
          }}
        >
          Api yang{" "}
          <span style={{ color: NIB1_COLORS.flameGold }}>Tidak Membakar?</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: NIB1_FONTS.sans,
            fontSize: 26,
            fontWeight: 600,
            color: "#F3C98B",
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          }}
        >
          Kisah Nabi Ibrahim AS dalam Bedah Sains &amp; Ilmu Kalam
        </div>
      </div>
    </AbsoluteFill>
  );
};

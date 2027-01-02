import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterRig } from "../../AmmarPart7_2D/components/CharacterRig";
import { CHARACTER_PRESETS } from "../../AmmarPart7_2D/components/characterPresets";
import {
  EmissiveBloomOrb,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";
import { KitabCameraHighlight } from "../../../components/KitabCameraHighlight";
import { EditorialBackground } from "../Background";
import { FireLandscape } from "../components/FireLandscape";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 07 — Logika Sains 1: Kunang-Kunang & Kitab Hal. 74 (101.20 -> 125.50s, 729f).
 * - 101.20..113.50s: Syaikh Husain al-Jisr mengajak berpikir pakai logika sains.
 * - 113.50..125.50s: KitabCameraHighlight Hal. 74 (cover_husun.jpg meluncur ke kiri atas -> stabilo RTL).
 */
export const Scene07Kunang: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.kunang.startSec + frame / fps;

  const kitabStartFrame = Math.round((113.5 - NIB1_SCENES.kunang.startSec) * fps); // 369f
  const isKitabPhase = frame >= kitabStartFrame;

  const camera = {
    azimuth: interpolate(frame, [0, kitabStartFrame], [-18, 12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    elevation: 6,
  };

  return (
    <AbsoluteFill>
      {!isKitabPhase ? (
        <>
          <FireLandscape mood="night" flameIntensity={0.15} />
          <VolumetricLightShafts
            id="nib1-s07-rays"
            tone="moonlight"
            originX={780}
            originY={200}
            intensity={0.22}
          />
          {/* Pijar kunang-kunang dingin */}
          <EmissiveBloomOrb
            x={760 + Math.sin(frame * 0.08) * 24}
            y={780 + Math.cos(frame * 0.06) * 16}
            radius={90}
            color={NIB1_COLORS.fireflyGlow}
            intensity={0.68}
          />
          <CharacterRig
            preset={CHARACTER_PRESETS.husain_al_jisr}
            mode="idle_spear"
            windStrength={0.35}
            headingDeg={60}
            camera={camera}
            width={1080}
            height={700}
            top={650}
            left={-120}
          />
          <ProceduralGrainOverlay opacity={0.04} />
          <FullScreenHeader
            sceneNumber={NIB1_SCENES.kunang.number}
            sceneLabel={NIB1_SCENES.kunang.label}
            tone="dark"
          />
          <div
            style={{
              position: "absolute",
              top: 220,
              left: 80,
              right: 80,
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
                color: NIB1_COLORS.fireflyGlow,
              }}
            >
              Logika Sains Syaikh Husain al-Jisr
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.serif,
                fontSize: 46,
                fontWeight: 700,
                color: "#FFF9EE",
                lineHeight: 1.25,
                textShadow: "0 4px 16px rgba(0,0,0,0.8)",
              }}
            >
              Cahaya Terang Tidak Selalu Membakar
            </div>
          </div>
        </>
      ) : (
        <>
          <EditorialBackground />
          <FullScreenHeader
            sceneNumber={NIB1_SCENES.kunang.number}
            sceneLabel="Kitab Al-Hushun Al-Hamidiyah • Hal. 74"
            tone="light"
          />
          <Sequence from={kitabStartFrame}>
            <KitabCameraHighlight
              image={NIB1_KITAB_ASSETS.kunangIbarot}
              aspectRatio={NIB1_KITAB_ASSETS.kunangAspect}
              highlights={[...NIB1_KITAB_ASSETS.kunangHighlights]}
              absTimeSec={absSec}
              headerTitle="Kitab Al-Hushun Al-Hamidiyah (Hlm. 74)"
              coverImage={NIB1_KITAB_ASSETS.coverHusun}
              footerBadge="Cahaya kunang-kunang (zat fosfor) menyala terang di malam hari, namun dingin dan tidak membakar."
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

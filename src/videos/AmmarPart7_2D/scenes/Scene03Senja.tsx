import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Hejaz } from "../../AmmarPart6_2D/scenes/Hejaz";
import { CharacterRig } from "../components/CharacterRig";
import { CHARACTER_PRESETS } from "../components/characterPresets";
import {
  EmissiveBloomOrb,
  EuphratesReflectionBand,
  FlowWindWisps,
  FractalBranchTree,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../components/VisualFX";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 03 — Saat Senja Turun & Semangkuk Susu (19.77 -> 29.97s, 306 frames).
 * Dua tokoh saling berhadapan. Potong ke tangan lalu ke sisi bahu pembawa susu.
 */
export const Scene03Senja: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = frame < 88
    ? { azimuth: -32, elevation: 10 }
    : frame < 179
      ? { azimuth: 0, elevation: 8 }
      : { azimuth: -46, elevation: 5 };
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });

  const camZoom = interpolate(frame, [0, 140, 260, 306], [1.0, 1.02, 1.08, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });

  const companionLeft = interpolate(frame, [0, 92], [-320, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });
  // Projected bowl center at transfer: (541, 909) in both rigs.
  const handoffDone = frame >= 126;

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          transformOrigin: "540px 980px",
          transform: `scale(${frame < 88 ? camZoom : frame < 179 ? 1.86 : 1.36})`,
        }}
      >
        <Hejaz place="camp" />

        {/* Nuansa senja amber lebih dalam saat matahari turun */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(22,26,44,0.62) 0%, rgba(164,90,62,0.22) 50%, rgba(242,190,118,0.18) 66%, rgba(36,24,18,0.42) 100%)",
          }}
        />

        {/* Pohon akasia gurun fraktal di kejauhan */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <FractalBranchTree x={92} y={1085} scale={1.1} seed={5} opacity={0.78} />
          <FractalBranchTree x={992} y={1095} scale={1.15} seed={14} opacity={0.8} />
        </svg>

        {/* Refleksi planar Eufrat di area bawah */}
        <EuphratesReflectionBand
          id="s03-eufrat"
          topY={1325}
          height={570}
          tone="sunset"
          orbX={540}
          orbColor="#F7D08A"
        />

        {/* Volumetric light & bloom hangat di titik serah-terima susu */}
        <VolumetricLightShafts id="s03-rays" tone="amber" originX={540} originY={190} intensity={0.18} />
        <EmissiveBloomOrb x={540} y={910} radius={110} color="#FFE09A" intensity={0.42} />

        {/* Open Two-Shot: Sahabat (kiri-depan) menyerahkan mangkuk susu 3D ke Ammar (kanan) */}
        <CharacterRig
          preset={CHARACTER_PRESETS.young_male}
          mode={frame < 92 ? "walk" : "receive_bowl"}
          poseRole="companion_offer"
          propOverride="bowl"
          showProp={!handoffDone}
          headingDeg={90}
          camera={camera}
          windStrength={1.0}
          width={760}
          height={720}
          top={611}
          left={frame >= 179 ? -38 : companionLeft}
        />

        <CharacterRig
          preset={CHARACTER_PRESETS.ammar_elderly}
          mode="receive_bowl"
          poseRole="ammar_receive"
          propOverride="bowl"
          showProp={handoffDone}
          headingDeg={-90}
          camera={camera}
          windStrength={1.1}
          width={780}
          height={730}
          top={590}
          left={312}
        />

        <FlowWindWisps tone="gold" count={22} opacity={0.45} areaTop={520} areaHeight={760} />
      </AbsoluteFill>

      <ProceduralGrainOverlay opacity={0.045} />

      <FullScreenHeader
        sceneNumber={AP7_SCENES.senja.number}
        sceneLabel={AP7_SCENES.senja.label}
        sceneStartFrame={AP7_SCENES.senja.from}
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
              fontFamily: AP7_FONTS.sans,
              fontSize: AP7_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#F6E2A8",
            }}
          >
            Senja di Shiffin
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.serif,
              fontSize: AP7_FONT_SIZES.title,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.15,
            }}
          >
            Ammar Tersenyum{" "}
            <span style={{ color: "#F7D36C" }}>Menyambut Tanda Itu</span>
          </h2>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

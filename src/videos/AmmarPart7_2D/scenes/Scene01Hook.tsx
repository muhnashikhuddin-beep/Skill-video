import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MilkBowl } from "../../AmmarPart6_2D/components/EditorialProps";
import { Hejaz } from "../../AmmarPart6_2D/scenes/Hejaz";
import { Shiffin3D } from "../components/Shiffin3D";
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
 * Scene 01 — Hook: Seteguk Susu di Medan Shiffin (0.00 -> 8.00s, 240 frames).
 * Memakai latar Hijaz/gurun perkemahan Part 6 R10 + karakter 3D Ammar identik
 * dengan fractal trees, volumetric light, flow wisps, planar reflection & bloom.
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const bowlSpring = spring({
    frame: Math.max(0, frame - 68),
    fps,
    config: AP7_MOTION.springPop,
  });

  const camZoom = interpolate(frame, [0, 240], [1.0, 1.08], {
    easing: AP7_MOTION.easeInOut,
  });
  const camPanY = interpolate(frame, [0, 240], [12, -8]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      {/* Dunia perkemahan Hijaz + 3D Ammar dengan kamera zoom lembut */}
      <AbsoluteFill
        style={{
          transformOrigin: "540px 980px",
          transform: `translateY(${camPanY}px) scale(${camZoom})`,
        }}
      >
        <Hejaz place="camp" />

        {/* Gradasi senja hangat di atas & bawah agar judul + subtitle selalu tajam */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16,28,36,0.52) 0%, rgba(16,28,36,0.08) 38%, rgba(255,212,138,0.12) 60%, rgba(36,24,18,0.34) 100%)",
          }}
        />

        {/* Pohon akasia gurun bercabang fraktal (kiri & kanan) */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <FractalBranchTree x={98} y={1080} scale={1.15} seed={3} opacity={0.86} />
          <FractalBranchTree x={990} y={1105} scale={1.0} seed={9} opacity={0.78} />
        </svg>

        {/* Refleksi planar tepi Sungai Eufrat + displacement map + flow map ripples */}
        <EuphratesReflectionBand
          id="s01-eufrat"
          topY={1310}
          height={580}
          tone="sunset"
          orbX={240}
          orbColor="#FFD98A"
        />

        {/* Volumetric light shafts diagonal (god rays senja) */}
        <VolumetricLightShafts id="s01-rays" tone="sunset" originX={180} originY={180} intensity={0.22} />

        {/* Emissive bloom di belakang mangkuk susu */}
        {bowlSpring > 0.02 && (
          <EmissiveBloomOrb
            x={228}
            y={870}
            radius={95}
            color="#FFE29A"
            intensity={0.78 * bowlSpring}
          />
        )}

        {/* Karakter 3D Ammar identik Part 6 R10 (kaki menapak Y=0) */}
        <Shiffin3D
          mode="stand"
          width={1080}
          height={680}
          top={620}
          left={0}
          facing={-1}
        />

        {/* Mangkuk susu bercahaya muncul tepat saat kata "seteguk susu" */}
        {bowlSpring > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: 118,
              top: 760,
              opacity: bowlSpring,
              transform: `scale(${0.78 + bowlSpring * 0.22}) translateY(${Math.sin(frame * 0.09) * 7}px)`,
              zIndex: 7,
            }}
          >
            <MilkBowl
              size={220}
              ripplePhase={(frame / fps) * 0.7}
              glowOpacity={0.82}
            />
          </div>
        )}

        {/* Aliran partikel angin flow-map */}
        <FlowWindWisps tone="gold" count={24} opacity={0.5} areaTop={520} areaHeight={780} />
      </AbsoluteFill>

      {/* Tekstur prosedural grain halus */}
      <ProceduralGrainOverlay opacity={0.045} />

      {/* Layer layar tetap: Header & Judul Pembuka */}
      <FullScreenHeader
        sceneNumber={AP7_SCENES.hook.number}
        sceneLabel={AP7_SCENES.hook.label}
        sceneStartFrame={AP7_SCENES.hook.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 16}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(200, 169, 107, 0.26)",
              border: `1.5px solid ${AP7_COLORS.highlight}`,
              color: "#F8E3AA",
              fontFamily: AP7_FONTS.sans,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Episode Terakhir · Part 7 (Tamat)
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.serif,
              fontSize: AP7_FONT_SIZES.hookTitle,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.14,
              textShadow: "0 4px 18px rgba(0,0,0,0.4)",
            }}
          >
            Seteguk Susu di{" "}
            <span style={{ color: "#F7D36C" }}>Medan Shiffin</span>
          </h1>

          <p
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.sans,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255, 249, 236, 0.9)",
              lineHeight: 1.35,
            }}
          >
            Lebih dari 30 tahun sejak nubuat Rasulullah{" "}
            <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.28em" }}>
              ﷺ
            </span>
          </p>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

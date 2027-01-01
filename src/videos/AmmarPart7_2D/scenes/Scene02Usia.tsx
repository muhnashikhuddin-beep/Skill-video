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
  AP7_SAFE_ZONE,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 02 — Tahun 37 H · Usia >90 Tahun (8.00 -> 19.77s, 353 frames).
 * Memakai latar medan Hijaz (`Hejaz place="badar"`) + karakter 3D Ammar mode `elder`
 * dengan tombak 3D bergetar realistis, pohon fraktal, volumetric light & flow wisps.
 */
export const Scene02Usia: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = { azimuth: interpolate(frame, [0, 195, 352], [-12, -26, -43]), elevation: 10 };
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });
  const statSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: AP7_MOTION.springPop,
  });
  const quoteSpring = spring({
    frame: Math.max(0, frame - 205),
    fps,
    config: AP7_MOTION.springCalm,
  });

  // Zoom halus menuju tangan Ammar yang bergetar memegang tombak (~205f)
  const camZoom = interpolate(frame, [0, 190, 250, 353], [1.0, 1.05, 1.2, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const camPanX = interpolate(frame, [0, 190, 260], [0, 0, -34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camPanY = interpolate(frame, [0, 190, 260], [0, 0, -24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          transformOrigin: "540px 960px",
          transform: `translate(${camPanX}px, ${camPanY}px) scale(${camZoom})`,
        }}
      >
        <Hejaz place="badar" />

        {/* Atmosfer senja teduh di atas medan Hijaz agar kontras tinggi */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(22,38,46,0.78) 0%, rgba(44,62,68,0.48) 38%, rgba(168,128,84,0.22) 64%, rgba(36,26,20,0.46) 100%)",
          }}
        />

        {/* Pohon akasia gurun fraktal di kejauhan */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <FractalBranchTree x={96} y={965} scale={1.15} seed={11} opacity={0.72} />
          <FractalBranchTree x={990} y={945} scale={0.95} seed={19} opacity={0.62} />
        </svg>

        <VolumetricLightShafts id="s02-rays" tone="amber" originX={820} originY={190} intensity={0.18} />

        {/* Karakter 3D Ammar lansia (>90 thn) — CharacterRig universal sesuai RIG_SPEC.md */}
        <CharacterRig
          preset={CHARACTER_PRESETS.ammar_elderly}
          mode="idle_spear"
          handTremor
          windStrength={1.2}
          headingDeg={-90}
          camera={camera}
          width={1080}
          height={740}
          top={580}
          left={160}
        />

        <FlowWindWisps tone="gold" count={26} opacity={0.48} areaTop={460} areaHeight={860} />
      </AbsoluteFill>

      <ProceduralGrainOverlay opacity={0.045} />

      {/* Kartu statistik Tahun & Usia (tetap di lapisan layar) */}
      <div
        style={{
          position: "absolute",
          left: AP7_SAFE_ZONE.left,
          top: 660,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          zIndex: 14,
          opacity: statSpring,
          transform: `translateY(${(1 - statSpring) * 18}px)`,
        }}
      >
        <div
          style={{
            padding: "20px 26px",
            borderRadius: 18,
            backgroundColor: "rgba(30, 29, 27, 0.78)",
            border: `2px solid ${AP7_COLORS.highlight}`,
            minWidth: 280,
          }}
        >
          <div
            style={{
              fontFamily: AP7_FONTS.sans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#F6E2A8",
            }}
          >
            Perang Shiffin
          </div>
          <div
            style={{
              fontFamily: AP7_FONTS.serif,
              fontSize: 54,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.08,
            }}
          >
            37 H
          </div>
        </div>

        <div
          style={{
            padding: "20px 26px",
            borderRadius: 18,
            backgroundColor: "rgba(44, 94, 79, 0.9)",
            border: `2px solid rgba(255, 249, 236, 0.35)`,
            minWidth: 280,
          }}
        >
          <div
            style={{
              fontFamily: AP7_FONTS.sans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#E7F2ED",
            }}
          >
            Usia Ammar
          </div>
          <div
            style={{
              fontFamily: AP7_FONTS.serif,
              fontSize: 54,
              fontWeight: 700,
              color: "#F7D36C",
              lineHeight: 1.08,
            }}
          >
            &gt;90 Thn
          </div>
        </div>

        {quoteSpring > 0.05 && (
          <div
            style={{
              padding: "14px 20px",
              borderRadius: 14,
              backgroundColor: "rgba(253, 252, 249, 0.96)",
              borderLeft: `5px solid ${AP7_COLORS.highlight}`,
              maxWidth: 320,
              opacity: quoteSpring,
            }}
          >
            <span
              style={{
                fontFamily: AP7_FONTS.sans,
                fontSize: 23,
                fontWeight: 700,
                color: AP7_COLORS.text,
                lineHeight: 1.3,
              }}
            >
              Tangan gemetar,
              <br />
              <span style={{ color: AP7_COLORS.accent }}>tekad tetap kokoh.</span>
            </span>
          </div>
        )}
      </div>

      <FullScreenHeader
        sceneNumber={AP7_SCENES.usia.number}
        sceneLabel={AP7_SCENES.usia.label}
        sceneStartFrame={AP7_SCENES.usia.from}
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
            Pejuang Tua di Barisan Depan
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
            Raga Menua,{" "}
            <span style={{ color: "#F7D36C" }}>Iman Tak Goyah</span>
          </h2>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

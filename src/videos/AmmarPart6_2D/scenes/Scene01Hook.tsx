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
  FlowWindWisps,
  FractalBranchTree,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../../AmmarPart7_2D/components/VisualFX";

import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 01 — Hook Full Layar (0.00 -> 7.25s, 218 frames):
 * Tanpa kertas lucek & tanpa bingkai kartu!
 * Perbandingan 1× bata (sahabat lain) vs 2× bata (Ammar — model 3D).
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #D9E5E0 0%, #EFE9DA 49%, #DFCEAC 49.2%, #F4E7C9 76%, #D7BF94 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      <Hejaz place="upper"/>
      <Hejaz place="lower"/>
      {/* Garis pembagi editorial tipis di antara 2 jalur */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 938,
          height: 4,
          backgroundColor: AP6_COLORS.text,
          opacity: 0.72,
        }}
      />

      {/* Header & judul pembuka */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.hook.number}
        sceneLabel={AP6_SCENES.hook.label}
        sceneStartFrame={AP6_SCENES.hook.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 18}px)`,
          }}
        >
          <div
            style={{
              alignSelf: "flex-start",
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(44, 94, 79, 0.12)",
              border: `1.5px solid ${AP6_COLORS.accent}`,
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: AP6_COLORS.accent,
              textTransform: "uppercase",
            }}
          >
            Kisah Sahabat
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.hookTitle,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: AP6_COLORS.text,
            }}
          >
            Satu Bata vs{" "}
            <span style={{ color: AP6_COLORS.clay }}>Dua Bata</span>
          </h1>
        </div>
      </FullScreenHeader>

      {/* ── Jalur 1 (Atas): Sahabat lain berjalan membawa 1 bata ── */}
      <div
        style={{
          position: "absolute",
          top: 440,
          right: 78,
          padding: "10px 22px",
          borderRadius: 14,
          backgroundColor: "rgba(253, 252, 249, 0.92)",
          border: `1.5px solid ${AP6_COLORS.borderStrong}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ fontFamily: AP6_FONTS.serif, fontSize: 42, fontWeight: 700, color: AP6_COLORS.text, lineHeight: 1 }}>
          1×
        </span>
        <span style={{ fontFamily: AP6_FONTS.sans, fontSize: 22, fontWeight: 600, color: AP6_COLORS.textSecondary, lineHeight: 1.2 }}>
          Sahabat lain
          <br />
          bawa 1 bata
        </span>
      </div>

      {/* Tumpukan dinding bata jalur 1 */}
      <svg
        width={180}
        height={180}
        viewBox="0 0 180 180"
        style={{ position: "absolute", right: 48, top: 752 }}
      >
        {[0, 1, 2, 3].map((row) =>
          [0, 1].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 62 + (row % 2) * 16}
              y={132 - row * 28}
              width={56}
              height={24}
              rx={3}
              fill={AP6_COLORS.clay}
              stroke={AP6_COLORS.text}
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      <Worker pose="walk" top={526} height={400} />
      {/* ── Jalur 2 (Bawah): Ammar (model 3D) berlari membawa 2 bata ── */}
      <div
        style={{
          position: "absolute",
          top: 956,
          left: 78,
          padding: "12px 24px",
          borderRadius: 14,
          backgroundColor: AP6_COLORS.accent,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: interpolate(frame, [70, 92], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <span style={{ fontFamily: AP6_FONTS.serif, fontSize: 44, fontWeight: 700, color: AP6_COLORS.highlight, lineHeight: 1 }}>
          2×
        </span>
        <span style={{ fontFamily: AP6_FONTS.sans, fontSize: 22, fontWeight: 600, color: "#FFFDF8", lineHeight: 1.2 }}>
          Ammar bin Yasir
          <br />
          berlari bawa 2 bata
        </span>
      </div>

      {/* Tumpukan dinding Masjid Nabawi jalur Ammar (lebih tinggi) */}
      <svg
        width={210}
        height={240}
        viewBox="0 0 210 240"
        style={{ position: "absolute", right: 36, top: 1285 }}
      >
        {[0, 1, 2, 3, 4, 5].map((row) =>
          [0, 1].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 68 + (row % 2) * 18}
              y={188 - row * 28}
              width={62}
              height={24}
              rx={3}
              fill={row >= 4 ? AP6_COLORS.highlight : AP6_COLORS.clay}
              stroke={AP6_COLORS.text}
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      <Worker pose="run" top={1061} height={462} />
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <FractalBranchTree x={68} y={810} scale={0.72} seed={3} opacity={0.62} />
        <FractalBranchTree x={74} y={1395} scale={0.92} seed={8} opacity={0.7} />
      </svg>
      <VolumetricLightShafts id="p6-s01-rays" tone="amber" originX={860} originY={120} intensity={0.14} />
      <FlowWindWisps tone="gold" count={20} opacity={0.42} areaTop={460} areaHeight={980} />
      <ProceduralGrainOverlay opacity={0.04} />
    </AbsoluteFill>
  );
};

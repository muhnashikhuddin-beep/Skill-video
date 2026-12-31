import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BannerProp, DesertHorizon } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 04 — Perang Badar 2 H & Tumbangnya Abu Jahal (40.00 -> 50.80s, 324 frames).
 */
export const Scene04Badar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  // Panji Abu Jahal tumbang tepat pada "akhirnya tumbang" (~49.30s -> local ~279f)
  const fallProgress = interpolate(frame, [210, 290], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });

  // Kemenangan umat Islam (~44.40s -> local ~132f)
  const victoryGlow = spring({
    frame: frame - 128,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const abuJahalCard = spring({
    frame: frame - 188, // ~46.45s
    fps,
    config: AP6_MOTION.springCalm,
  });

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.badar.number}
      sceneLabel={AP6_SCENES.badar.label}
      sceneStartFrame={AP6_SCENES.badar.from}
      sceneDurationInFrames={AP6_SCENES.badar.durationInFrames}
      align="space-between"
    >
      {/* Timeline atas 1 H -> 2 H */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          opacity: headerSpring,
          transform: `translateY(${(1 - headerSpring) * 14}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: AP6_COLORS.surfaceMuted,
              border: `1.5px solid ${AP6_COLORS.borderStrong}`,
              fontSize: 22,
              fontWeight: 600,
              color: AP6_COLORS.textSecondary,
            }}
          >
            1 H · Madinah
          </span>
          <span style={{ color: AP6_COLORS.highlightText, fontSize: 26, fontWeight: 700 }}>
            →
          </span>
          <span
            style={{
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: AP6_COLORS.accent,
              fontSize: 22,
              fontWeight: 700,
              color: "#FFFDF8",
            }}
          >
            2 H · Lembah Badar
          </span>
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: AP6_FONT_SIZES.title,
            fontWeight: 700,
            lineHeight: 1.12,
            color: AP6_COLORS.text,
          }}
        >
          Perang Badar <span style={{ color: AP6_COLORS.danger }}>Berkecamuk</span>
        </h2>
      </div>

      {/* Ilustrasi 2D Lembah Badar: Panji Kaum Muslimin vs Panji Abu Jahal yang tumbang */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 540,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #F3EADF 0%, #EFE2C8 65%, #E3D3B3 100%)",
          marginTop: 18,
        }}
      >
        {/* Matahari Badar & debu pasir halus */}
        <svg
          width={920}
          height={540}
          viewBox="0 0 920 540"
          style={{ position: "absolute", inset: 0 }}
        >
          <circle cx={210} cy={126} r={76} fill="#F5DFAB" opacity={0.4 + victoryGlow * 0.45} />
          {/* Garis angin pasir */}
          {[140, 210, 285].map((y, idx) => {
            const xOff = (frame * (2.6 + idx * 0.6)) % 920;
            return (
              <line
                key={y}
                x1={xOff - 120}
                y1={y}
                x2={xOff + 70}
                y2={y}
                stroke={AP6_COLORS.sandDark}
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={0.45}
              />
            );
          })}
        </svg>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <DesertHorizon scrollX={frame * 0.6} height={190} />
        </div>

        {/* Panji Kemenangan Umat Islam (kiri, tegak tertancap di pasir) */}
        <div
          style={{
            position: "absolute",
            left: 155,
            bottom: 36,
            transform: `translateY(${(1 - victoryGlow) * 28}px)`,
          }}
        >
          <BannerProp
            color={AP6_COLORS.accent}
            accentColor={AP6_COLORS.highlight}
            tiltDeg={0}
            wavePhase={frame * 0.14}
            label="BADAR"
            height={295}
          />
        </div>

        {/* Panji Abu Jahal (kanan, tumbang rebah di atas pasir) */}
        <div
          style={{
            position: "absolute",
            right: 225,
            bottom: 42,
          }}
        >
          <BannerProp
            color={AP6_COLORS.danger}
            accentColor={AP6_COLORS.sand}
            tiltDeg={interpolate(fallProgress, [0, 1], [0, -76])}
            wavePhase={frame * 0.16 * (1 - fallProgress * 0.85)}
            label="QURAISY"
            height={260}
          />
        </div>

        {/* Debu saat panji tumbang */}
        {fallProgress > 0.55 && (
          <svg
            width={260}
            height={100}
            viewBox="0 0 260 100"
            style={{
              position: "absolute",
              right: 40,
              bottom: 58,
              pointerEvents: "none",
            }}
          >
            <circle
              cx={145}
              cy={62 - (fallProgress - 0.55) * 38}
              r={18 + (fallProgress - 0.55) * 44}
              fill={AP6_COLORS.dust}
              opacity={Math.max(0, (1 - fallProgress) * 1.4)}
            />
            <circle
              cx={190}
              cy={72 - (fallProgress - 0.55) * 24}
              r={14 + (fallProgress - 0.55) * 34}
              fill={AP6_COLORS.sandDark}
              opacity={Math.max(0, (1 - fallProgress) * 1.2)}
            />
          </svg>
        )}
      </div>

      {/* Kartu status Abu Jahal */}
      <div
        style={{
          marginTop: 22,
          padding: "22px 28px",
          borderRadius: 18,
          backgroundColor: AP6_COLORS.dangerSoft,
          border: `2px solid ${AP6_COLORS.danger}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: abuJahalCard,
          transform: `translateY(${(1 - abuJahalCard) * 16}px)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              color: AP6_COLORS.danger,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Penyiksa Keluarga Yasir
          </span>
          <span
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 38,
              fontWeight: 700,
              color: AP6_COLORS.text,
            }}
          >
            Abu Jahal Akhirnya Tumbang
          </span>
        </div>

        {/* Simbol silang tipis */}
        <svg width={52} height={52} viewBox="0 0 52 52">
          <circle cx={26} cy={26} r={23} fill={AP6_COLORS.danger} />
          <path d="M 17 17 L 35 35 M 35 17 L 17 35" stroke="#FFFDF8" strokeWidth={4.5} strokeLinecap="round" />
        </svg>
      </div>
    </SceneFrame>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Hejaz } from "../../AmmarPart6_2D/scenes/Hejaz";
import {
  EmissiveBloomOrb,
  EuphratesReflectionBand,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../components/VisualFX";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP7_ARABIC_STYLE,
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SAFE_ZONE,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 07 — Doa Rahimahumullah & Ajakan (73.20 -> 79.50s, 189 frames).
 * Latar malam Hijaz (`Hejaz place="night"`) dengan bulan sabit tajam, bloom,
 * sinar volumetrik rembulan, refleksi Eufrat malam & kartu CTA rapi.
 */
export const Scene07DoaCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: AP7_MOTION.springPop,
  });
  const actionSpring = spring({
    frame: Math.max(0, frame - 66),
    fps,
    config: AP7_MOTION.springCalm,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <Hejaz place="night" />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(12,24,34,0.6) 0%, rgba(20,38,46,0.28) 65%, rgba(20,28,32,0.52) 100%)",
        }}
      />

      {/* Refleksi planar rembulan di permukaan air Eufrat malam */}
      <EuphratesReflectionBand
        id="s07-eufrat"
        topY={1375}
        height={530}
        tone="night"
        orbX={540}
        orbColor="#DCEEFF"
      />

      {/* Volumetric moonlight rays */}
      <VolumetricLightShafts id="s07-rays" tone="moonlight" originX={540} originY={180} intensity={0.18} />

      {/* Emissive bloom di belakang bulan sabit */}
      <EmissiveBloomOrb x={540} y={600} radius={115} color="#F7D36C" intensity={0.72} />

      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <mask id="ap7-crescent-mask">
            <rect x={0} y={0} width={1080} height={1920} fill="#FFFFFF" />
            <circle cx={566} cy={584} r={52} fill="#000000" />
          </mask>
        </defs>
        <circle
          cx={540}
          cy={600}
          r={62}
          fill="#F7D36C"
          mask="url(#ap7-crescent-mask)"
          opacity={0.96}
        />
        {[
          [220, 480],
          [320, 390],
          [760, 420],
          [860, 540],
          [690, 590],
          [390, 620],
        ].map(([sx, sy], i) => (
          <circle
            key={i}
            cx={sx}
            cy={sy}
            r={2.4}
            fill="#FFFDF2"
            opacity={0.45 + Math.sin(frame * 0.1 + i) * 0.3}
          />
        ))}
      </svg>

      <FlowWindWisps tone="silver" count={18} opacity={0.4} areaTop={360} areaHeight={940} />
      <ProceduralGrainOverlay opacity={0.04} />

      {/* Kartu doa utama */}
      <div
        style={{
          position: "absolute",
          left: AP7_SAFE_ZONE.left,
          right: AP7_SAFE_ZONE.right,
          top: 760,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          alignItems: "center",
          textAlign: "center",
          zIndex: 12,
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "36px 32px",
            borderRadius: 24,
            backgroundColor: "rgba(253, 252, 249, 0.96)",
            border: `2.5px solid ${AP7_COLORS.highlight}`,
            opacity: cardSpring,
            transform: `scale(${0.92 + cardSpring * 0.08})`,
          }}
        >
          <div
            style={{
              ...AP7_ARABIC_STYLE,
              fontSize: 64,
              fontWeight: 700,
              color: AP7_COLORS.accent,
            }}
          >
            رَحِمَهُمُ اللَّهُ
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: AP7_FONTS.serif,
              fontSize: 40,
              fontWeight: 700,
              color: AP7_COLORS.text,
            }}
          >
            Ketik “Rahimahumullah”
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: AP7_FONTS.sans,
              fontSize: 26,
              fontWeight: 500,
              color: AP7_COLORS.textSecondary,
            }}
          >
            Semoga Allah merahmati Yasir, Sumayyah &amp; Ammar
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 18,
            width: "100%",
            opacity: actionSpring,
            transform: `translateY(${(1 - actionSpring) * 14}px)`,
          }}
        >
          {[
            { label: "Simpan Seri Ini", sub: "Part 1 – Part 7" },
            { label: "Bagikan Kisahnya", sub: "Agar Terus Dikenang" },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                flex: 1,
                padding: "20px 18px",
                borderRadius: 18,
                backgroundColor: "rgba(44, 94, 79, 0.9)",
                border: `1.5px solid rgba(247, 211, 108, 0.7)`,
                color: AP7_COLORS.cream,
              }}
            >
              <div
                style={{
                  fontFamily: AP7_FONTS.sans,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontFamily: AP7_FONTS.sans,
                  fontSize: 20,
                  color: "#F6E2A8",
                }}
              >
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>

      <FullScreenHeader
        sceneNumber={AP7_SCENES.doaCta.number}
        sceneLabel={AP7_SCENES.doaCta.label}
        sceneStartFrame={AP7_SCENES.doaCta.from}
        tone="light-text"
      >
        <div style={{ marginTop: 18 }}>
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
            Doa &amp; Teladan
          </span>
          <h2
            style={{
              margin: "6px 0 0",
              fontFamily: AP7_FONTS.serif,
              fontSize: AP7_FONT_SIZES.title,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.15,
            }}
          >
            Kenang Perjuangan{" "}
            <span style={{ color: "#F7D36C" }}>Mereka</span>
          </h2>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ArticulatedCanonicalSVG } from "../../AmmarPart6_2D/components/ArticulatedCanonicalSVG";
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
 * Full-screen dengan efek kamera close-up fokus pada tangan bergetar memegang tombak lentur
 * sementara sorban berkibar & tekad Ammar tetap kokoh.
 */
export const Scene02Usia: React.FC = () => {
  const frame = useCurrentFrame();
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

  // Kamera bergeser dari wide -> zoom-in dramatis saat kata "Tangannya gemetar..." (~frame 208)
  const camZoom = interpolate(frame, [0, 195, 250, 353], [1.0, 1.06, 1.24, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const camPanX = interpolate(frame, [0, 195, 260], [0, 0, -42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camPanY = interpolate(frame, [0, 195, 260], [0, 0, -28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Getaran realistis tangan lansia memegang tombak fleksibel (puncak di 210–353f)
  const tremorAmp = interpolate(frame, [180, 225], [0.18, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tremorFlex =
    Math.sin(frame * 0.92) * 0.42 * tremorAmp +
    Math.sin(frame * 0.25) * 0.22;
  const handTremorDeg = Math.sin(frame * 0.85) * 2.4 * tremorAmp;

  const windWave = Math.sin(frame * 0.24) * 14 + Math.sin(frame * 0.11) * 5;
  const horizonY = 1235;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #25343D 0%, #3E545A 34%, #8E836D 56%, #BFA077 64.2%, #68533D 64.5%, #3C2E24 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      <AbsoluteFill
        style={{
          transformOrigin: "540px 960px",
          transform: `translate(${camPanX}px, ${camPanY}px) scale(${camZoom})`,
        }}
      >
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Lingkaran aura keteguhan di belakang Ammar */}
          <circle cx={680} cy={920} r={310} fill="#F5DFB0" opacity={0.14} />
          <circle cx={680} cy={920} r={190} fill="#FFF2CE" opacity={0.2} />

          {/* Garis angin & pasir gurun Shiffin */}
          {[
            { y: 690, w: 300, speed: 3.1 },
            { y: 840, w: 420, speed: 2.3 },
            { y: 1010, w: 260, speed: 3.8 },
            { y: 1160, w: 380, speed: 2.7 },
          ].map((line, i) => (
            <line
              key={i}
              x1={((frame * line.speed + i * 240) % 1380) - 300}
              y1={line.y}
              x2={((frame * line.speed + i * 240) % 1380) - 300 + line.w}
              y2={line.y}
              stroke="#FFF4D9"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.15}
            />
          ))}

          {/* Bukit horizon & lantai gurun */}
          <path
            d={`M 0 ${horizonY} Q 280 ${horizonY - 82} 590 ${horizonY - 34} Q 880 ${horizonY - 102} 1080 ${horizonY - 40} L 1080 ${horizonY} Z`}
            fill="#5E4D3B"
            opacity={0.78}
          />
          <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#46362A" />
          <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke="#E4C185" strokeWidth={2} opacity={0.3} />
        </svg>

        {/* Karakter Ammar kanonis menghadap kiri gagah memegang tombak lentur */}
        <div
          style={{
            position: "absolute",
            right: 120,
            bottom: 682,
            zIndex: 6,
          }}
        >
          <ArticulatedCanonicalSVG
            role="ammar"
            height={560}
            flipX={1}
            weapon="spear"
            weaponFlex={tremorFlex}
            frontShoulderDeg={-16 + handTremorDeg}
            frontElbowDeg={-22 - handTremorDeg * 0.7}
            torsoLeanDeg={4}
            headTiltDeg={-2}
            turbanWaveDeg={-windWave}
            bobY={Math.sin(frame * 0.1) * 3}
          />
        </div>
      </AbsoluteFill>

      {/* Kartu statistik Tahun & Usia di sisi kiri (tetap di layar) */}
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
            backgroundColor: "rgba(30, 29, 27, 0.72)",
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
            backgroundColor: "rgba(44, 94, 79, 0.84)",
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
              backgroundColor: "rgba(253, 252, 249, 0.94)",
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

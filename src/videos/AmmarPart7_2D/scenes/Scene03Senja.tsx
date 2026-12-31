import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ArticulatedCanonicalSVG } from "../../AmmarPart6_2D/components/ArticulatedCanonicalSVG";
import { MilkBowl } from "../../AmmarPart6_2D/components/EditorialProps";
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
 * Full-screen senja keemasan: matahari turun perlahan, Ammar rehat dan tersenyum
 * menyambut semangkuk susu yang disodorkan ke hadapannya.
 */
export const Scene03Senja: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });

  // Matahari senja turun lembut di balik bukit
  const sunY = interpolate(frame, [0, 306], [900, 1140], {
    easing: AP7_MOTION.easeInOut,
  });

  // Gerak mangkuk susu masuk mendekati tangan Ammar ("Disodorkanlah susu..." ~155f)
  const offerProgress = interpolate(frame, [130, 215], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });
  const bowlX = interpolate(offerProgress, [0, 1], [60, 250]);
  const bowlY = interpolate(offerProgress, [0, 1], [1060, 955]);

  // Ammar menunduk lembut & tersenyum saat melihat susu
  const reachArm = interpolate(frame, [155, 225], [-10, -48], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });
  const gentleNod = interpolate(frame, [215, 260], [0, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const windWave = Math.sin(frame * 0.16) * 8;
  const horizonY = 1235;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #1E2538 0%, #4C3F53 26%, #B46A4D 52%, #EAB676 64.2%, #594133 64.5%, #34241C 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {/* Matahari turun */}
        <circle cx={540} cy={sunY} r={320} fill="#FCE0A0" opacity={0.14} />
        <circle cx={540} cy={sunY} r={195} fill="#FFEAB8" opacity={0.28} />
        <circle cx={540} cy={sunY} r={108} fill="#FFF5DA" opacity={0.56} />

        {/* Awan tipis senja */}
        <ellipse cx={290 + frame * 0.18} cy={580} rx={170} ry={22} fill="#F8D29B" opacity={0.16} />
        <ellipse cx={760 - frame * 0.14} cy={650} rx={210} ry={26} fill="#F4B781" opacity={0.14} />

        {/* Bukit horizon */}
        <path
          d={`M 0 ${horizonY} Q 250 ${horizonY - 88} 540 ${horizonY - 40} Q 820 ${horizonY - 96} 1080 ${horizonY - 30} L 1080 ${horizonY} Z`}
          fill="#5B3D32"
          opacity={0.78}
        />
        <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#3B2B23" />
        <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke="#E8BA7A" strokeWidth={2} opacity={0.35} />
      </svg>

      {/* Karakter Ammar kanonis di kanan menyambut mangkuk susu */}
      <div
        style={{
          position: "absolute",
          right: 170,
          bottom: 682,
          zIndex: 6,
        }}
      >
        <ArticulatedCanonicalSVG
          role="ammar"
          height={540}
          flipX={1}
          weapon="none"
          frontShoulderDeg={reachArm}
          frontElbowDeg={-26}
          torsoLeanDeg={offerProgress * 7}
          headTiltDeg={gentleNod}
          turbanWaveDeg={-windWave}
          bobY={Math.sin(frame * 0.09) * 3}
        />
      </div>

      {/* Mangkuk susu bercahaya disodorkan dari kiri menuju Ammar */}
      {offerProgress > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: bowlX,
            top: bowlY,
            opacity: interpolate(offerProgress, [0, 0.25], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `scale(${0.86 + offerProgress * 0.14})`,
            zIndex: 8,
          }}
        >
          <MilkBowl
            size={230}
            ripplePhase={(frame / fps) * 0.6}
            glowOpacity={0.6 + offerProgress * 0.3}
          />
          <div
            style={{
              marginTop: 8,
              textAlign: "center",
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(30, 29, 27, 0.72)",
              border: `1.5px solid ${AP7_COLORS.highlight}`,
              color: "#F8E3AA",
              fontFamily: AP7_FONTS.sans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            Seteguk Susu
          </div>
        </div>
      )}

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

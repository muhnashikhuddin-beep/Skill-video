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
 * Latar perkemahan Hijaz senja (`Hejaz place="camp"`) + 3D Ammar mode `receive`
 * yang menunduk lembut, berkedip, dan mengulurkan kedua tangan menyambut susu.
 */
export const Scene03Senja: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });

  const offerProgress = interpolate(frame, [130, 215], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });
  const bowlX = interpolate(offerProgress, [0, 1], [65, 290]);
  const bowlY = interpolate(offerProgress, [0, 1], [1035, 925]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <Hejaz place="camp" />

      {/* Nuansa senja amber lebih dalam saat matahari turun */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(22,26,44,0.62) 0%, rgba(164,90,62,0.22) 50%, rgba(242,190,118,0.22) 66%, rgba(36,24,18,0.42) 100%)",
        }}
      />

      {/* Karakter 3D Ammar menunduk lembut & mengulurkan tangan menerima susu */}
      <Shiffin3D
        mode="receive"
        width={1080}
        height={700}
        top={600}
        left={125}
        facing={-1}
      />

      {/* Mangkuk susu bercahaya disodorkan dari kiri ke hadapan tangan 3D Ammar */}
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
            glowOpacity={0.62 + offerProgress * 0.32}
          />
          <div
            style={{
              marginTop: 8,
              textAlign: "center",
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(30, 29, 27, 0.78)",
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

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
 * 2 karakter 3D berhadapan di atas latar perkemahan Hijaz senja:
 * Sahabat berjalan masuk membawa mangkuk susu 3D kayu, lalu menyerahkannya langsung
 * ke tangan Ammar (tanpa mangkuk melayang!).
 */
export const Scene03Senja: React.FC = () => {
  const frame = useCurrentFrame();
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

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          transformOrigin: "540px 980px",
          transform: `scale(${camZoom})`,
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

        {/* Sahabat (kiri) menyerahkan mangkuk susu 3D langsung ke tangan Ammar (kanan) */}
        <Shiffin3D
          mode="receive"
          width={1080}
          height={740}
          top={560}
          left={0}
          facing={-1}
        />
      </AbsoluteFill>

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

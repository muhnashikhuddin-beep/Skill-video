import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_MOTION,
  NIB1_SCENES,
  NIB1_VIDEO_ASSETS,
} from "../theme";

/**
 * Scene 01 — Hook: Intro Video Tangan & Lilin -> Crossfade 0.4s -> Kobaran Api Raksasa
 * - 00:00.0–00:04.5 (0..135f): public/840243411_1798885756249416.mp4 (10.027s),
 *   playbackRate 1.6x, startFrom 0, endAt 222 (7.4s sumber) agar momen jari menyentuh api
 *   & tarikan asap jatuh pas sebelum transisi 00:04.5.
 * - 00:04.1–00:12.6 (123..378f): public/958219472_1798884968553572.mp4 (15.019s),
 *   mixBlendMode: 'screen' di atas latar gelap hangat #0b0705 + pendar oranye berdenyut.
 */
const EMBERS = Array.from({ length: 24 }, (_, i) => ({
  x: random(`s01-ex-${i}`) * 100,
  speed: 0.9 + random(`s01-es-${i}`) * 1.6,
  offset: random(`s01-eo-${i}`) * 100,
  size: 3 + random(`s01-er-${i}`) * 4,
  swayAmp: 10 + random(`s01-ea-${i}`) * 24,
  swayFreq: 0.03 + random(`s01-ef-${i}`) * 0.04,
}));

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cutFrame = Math.round(NIB1_VIDEO_ASSETS.introCutSec * fps); // 135
  const fadeFrames = Math.round(NIB1_VIDEO_ASSETS.introCrossfadeSec * fps); // 12
  const fireStartFrame = cutFrame - fadeFrames; // 123 (00:04.1)

  // Opacity crossfade 0.4s dari lilin ke kobaran api
  const candleOpacity = interpolate(frame, [fireStartFrame, cutFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: NIB1_MOTION.easeInOut,
  });
  const fireOpacity = interpolate(frame, [fireStartFrame, cutFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: NIB1_MOTION.easeInOut,
  });

  // Denyut pendar oranye hangat di belakang video api
  const glowPulse = 0.72 + Math.sin(frame * 0.11) * 0.14 + Math.sin(frame * 0.23) * 0.06;

  // Judul pembuka tenang
  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0705", overflow: "hidden" }}>
      {/* Lapisan 1: Video Kobaran Api (mulai 00:04.1 dengan crossfade 0.4s) */}
      <Sequence from={fireStartFrame} durationInFrames={NIB1_SCENES.hook.durationInFrames - fireStartFrame}>
        <AbsoluteFill style={{ backgroundColor: "#0b0705", opacity: fireOpacity }}>
          {/* Pendar oranye lembut berdenyut (radial gradient halus, tanpa banding) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(ellipse 90% 65% at 50% 68%, rgba(255, 118, 32, ${0.42 * glowPulse}) 0%, rgba(168, 52, 12, ${0.22 * glowPulse}) 45%, rgba(11, 7, 5, 0) 78%)`,
            }}
          />

          <OffthreadVideo
            src={staticFile(NIB1_VIDEO_ASSETS.bonfireLoop)}
            muted
            playbackRate={0.94}
            startFrom={0}
            endAt={442}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              mixBlendMode: "screen",
            }}
          />

          {/* Bara api halus sinusoidal (deterministik) */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {EMBERS.map((e, i) => {
              const progress = ((frame * e.speed * 0.45 + e.offset) % 100) / 100;
              const y = 1620 - progress * 1240;
              const x = (e.x / 100) * 1080 + Math.sin(frame * e.swayFreq + i) * e.swayAmp;
              const alpha = Math.sin(progress * Math.PI) * 0.65;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={e.size}
                  fill={i % 2 === 0 ? "#FFD27D" : "#FF7D2E"}
                  opacity={alpha}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      </Sequence>

      {/* Lapisan 2: Video Intro Tangan & Lilin (00:00–00:04.5) */}
      {frame < cutFrame + 2 && (
        <AbsoluteFill style={{ opacity: candleOpacity, backgroundColor: "#0b0705" }}>
          <OffthreadVideo
            src={staticFile(NIB1_VIDEO_ASSETS.candleIntro)}
            muted
            playbackRate={1.6}
            startFrom={0}
            endAt={222}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Vignette gelap lembut atas & bawah agar judul & subtitle sangat terbaca */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(11,7,5,0.68) 0%, rgba(11,7,5,0.18) 28%, rgba(11,7,5,0) 52%, rgba(11,7,5,0.52) 78%, rgba(11,7,5,0.88) 100%)",
        }}
      />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.hook.number}
        sceneLabel={NIB1_SCENES.hook.label}
        tone="dark"
      />

      {/* Judul Hook terkunci di atas */}
      <div
        style={{
          position: "absolute",
          top: 192,
          left: 80,
          right: 80,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 18}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.2,
            color: "#FFF6E5",
            textShadow: "0 4px 18px rgba(0,0,0,0.85)",
          }}
        >
          Api yang{" "}
          <span style={{ color: NIB1_COLORS.flameGold }}>Tidak Membakar?</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: NIB1_FONTS.sans,
            fontSize: 26,
            fontWeight: 600,
            color: "rgba(255, 240, 210, 0.88)",
            textShadow: "0 2px 10px rgba(0,0,0,0.85)",
          }}
        >
          Kisah Nabi Ibrahim AS dalam Bedah Sains &amp; Ilmu Kalam
        </div>
      </div>
    </AbsoluteFill>
  );
};

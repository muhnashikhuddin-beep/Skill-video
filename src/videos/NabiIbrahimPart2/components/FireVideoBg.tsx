import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const BONFIRE_MP4 = "958219472_1798884968553572.mp4"; // 1080×1920, 24fps, 15.019s
const SEG_FRAMES = 420; // 14.0s @ 30fps (aman di bawah 15.019s)
const XFADE = 18; // 0.6s crossfade antar loop

export interface FireVideoBgProps {
  /** 'warm' | 'cool' | 'warm-to-cool' */
  mode?: "warm" | "cool" | "warm-to-cool";
  /** Redup tambahan agar kartu & teks di atasnya tetap tajam */
  dimOverlayOpacity?: number;
  /** Vignette gelap tipis di bawah untuk keterbacaan subtitle putih */
  bottomVignetteOpacity?: number;
}

/**
 * FireVideoBg — Memakai ulang video kobaran api latar hitam dari Part 1
 * (public/958219472_1798884968553572.mp4) dengan mixBlendMode: 'screen',
 * aman untuk durasi scene > 15s lewat dua segmen crossfade mulus tanpa EOF.
 */
export const FireVideoBg: React.FC<FireVideoBgProps> = ({
  mode = "cool",
  dimOverlayOpacity = 0.28,
  bottomVignetteOpacity = 0.84,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const coolT =
    mode === "cool"
      ? 1
      : mode === "warm"
        ? 0
        : interpolate(frame, [0, Math.round(durationInFrames * 0.72)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  const hueRotate = interpolate(coolT, [0, 1], [0, 190]);
  const saturate = interpolate(coolT, [0, 1], [1.0, 0.85]);
  const brightness = interpolate(coolT, [0, 1], [1.0, 0.92]);
  const flameOpacity = interpolate(coolT, [0, 1], [0.96, 0.72]);
  const bgColor = interpolateColors(coolT, [0, 1], ["#0b0705", "#06151b"]);

  const warmPulse = (0.74 + Math.sin(frame * 0.1) * 0.12) * (1 - coolT);
  const coolPulse = (0.72 + Math.sin(frame * 0.07 + 1.1) * 0.12) * coolT;

  const needSecond = durationInFrames > SEG_FRAMES - XFADE;
  const seg1FadeOut = needSecond
    ? interpolate(frame, [SEG_FRAMES - XFADE, SEG_FRAMES], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const seg2FadeIn = needSecond
    ? interpolate(frame, [SEG_FRAMES - XFADE, SEG_FRAMES], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const videoStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    mixBlendMode: "screen",
    filter: `hue-rotate(${hueRotate.toFixed(1)}deg) saturate(${saturate.toFixed(3)}) brightness(${brightness.toFixed(3)})`,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      {/* Pendar hangat awal / bawah */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 88% 62% at 50% 72%, rgba(255, 123, 0, ${(0.38 * warmPulse).toFixed(3)}) 0%, rgba(11, 7, 5, 0) 76%)`,
        }}
      />
      {/* Pendar biru-emerald sejuk */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 90% 68% at 50% 56%, rgba(92, 225, 230, ${(0.28 * coolPulse).toFixed(3)}) 0%, rgba(44, 152, 210, ${(0.18 * coolPulse).toFixed(3)}) 44%, rgba(6, 21, 27, 0) 78%)`,
        }}
      />

      {/* Segmen 1 (0..SEG_FRAMES) */}
      <Sequence from={0} durationInFrames={Math.min(durationInFrames, SEG_FRAMES)}>
        <AbsoluteFill style={{ opacity: flameOpacity * seg1FadeOut }}>
          <OffthreadVideo
            src={staticFile(BONFIRE_MP4)}
            muted
            startFrom={0}
            endAt={SEG_FRAMES}
            style={videoStyle}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Segmen 2 (crossfade mulus bila scene > 13.4s) */}
      {needSecond && (
        <Sequence
          from={SEG_FRAMES - XFADE}
          durationInFrames={Math.min(SEG_FRAMES, durationInFrames - (SEG_FRAMES - XFADE))}
        >
          <AbsoluteFill style={{ opacity: flameOpacity * seg2FadeIn }}>
            <OffthreadVideo
              src={staticFile(BONFIRE_MP4)}
              muted
              startFrom={24}
              endAt={Math.min(440, 24 + SEG_FRAMES)}
              style={videoStyle}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {dimOverlayOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(5, 12, 20, ${dimOverlayOpacity})`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Vignette gelap lembut atas & bawah */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `linear-gradient(180deg, rgba(6,13,24,0.52) 0%, rgba(6,13,24,0) 28%, rgba(6,13,24,0) 60%, rgba(6,13,24,${(bottomVignetteOpacity * 0.6).toFixed(2)}) 78%, rgba(6,13,24,${bottomVignetteOpacity.toFixed(2)}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

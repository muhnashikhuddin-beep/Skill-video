import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  interpolateColors,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * AnimatedCoolFireBg — Latar gambar staticFile('fire-cool-bg.jpg') yang hidup
 * 100% deterministik (useCurrentFrame + random() Remotion, tanpa Three.js).
 *
 * Fitur:
 * 1. Slow Ken Burns zoom (scale 1.0 -> 1.07) sepanjang durasi scene.
 * 2. 2 layer radial glow (mixBlendMode: 'screen') berdenyut halus dgn kombinasi 2 gelombang Math.sin:
 *    - Glow oranye hangat (#ff7b00) di area bawah-tengah (api kayu).
 *    - Glow biru-cyan sejuk (#5ce1e6) di area tengah-atas (pusaran cahaya dingin).
 * 3. 45 partikel bara & cahaya (div dengan soft box-shadow) naik melingkar sinusoidal:
 *    oranye di sepertiga bawah -> transisi halus ke cyan/biru muda -> memudar sebelum tepi atas.
 * 4. Vignette gelap tipis di area bawah agar subtitle putih terang terbaca tajam.
 */
interface ParticleSeed {
  xPct: number;
  startOffset: number;
  riseSpeed: number;
  size: number;
  swayAmpX: number;
  swayFreq: number;
  orbitAmpY: number;
  phase: number;
  twinkleFreq: number;
}

const PARTICLES: ParticleSeed[] = Array.from({ length: 45 }, (_, i) => ({
  xPct: 16 + random(`acfb-x-${i}`) * 68,
  startOffset: random(`acfb-off-${i}`),
  riseSpeed: 0.0022 + random(`acfb-spd-${i}`) * 0.0034,
  size: 3.5 + random(`acfb-sz-${i}`) * 6.5,
  swayAmpX: 16 + random(`acfb-sx-${i}`) * 46,
  swayFreq: 0.028 + random(`acfb-sf-${i}`) * 0.036,
  orbitAmpY: 4 + random(`acfb-sy-${i}`) * 10,
  phase: random(`acfb-ph-${i}`) * Math.PI * 2,
  twinkleFreq: 0.06 + random(`acfb-tw-${i}`) * 0.09,
}));

export interface AnimatedCoolFireBgProps {
  /** Opacity tambahan untuk vignette bawah (default 0.78) */
  bottomVignetteOpacity?: number;
  /** Redup tipis di belakang kartu editorial jika diperlukan (default 0) */
  dimOverlayOpacity?: number;
  /** Override durasi zoom dalam frame jika dipakai lintas Sequence */
  zoomDurationInFrames?: number;
}

export const AnimatedCoolFireBg: React.FC<AnimatedCoolFireBgProps> = ({
  bottomVignetteOpacity = 0.78,
  dimOverlayOpacity = 0,
  zoomDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const zoomSpan = Math.max(1, zoomDurationInFrames ?? durationInFrames);
  const scale = interpolate(frame, [0, zoomSpan], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Denyut halus kombinasi 2 gelombang Math.sin untuk masing-masing glow
  const warmPulse =
    0.76 +
    Math.sin(frame * 0.085) * 0.14 +
    Math.sin(frame * 0.19 + 0.9) * 0.08;
  const coolPulse =
    0.74 +
    Math.sin(frame * 0.06 + 1.4) * 0.15 +
    Math.sin(frame * 0.14 + 2.6) * 0.07;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d18", overflow: "hidden" }}>
      {/* 1. Gambar latar full-screen + slow Ken Burns zoom */}
      <Img
        src={staticFile("fire-cool-bg.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 62%",
        }}
      />

      {/* 2a. Glow oranye hangat (#ff7b00) area bawah-tengah (api kayu) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          mixBlendMode: "screen",
          pointerEvents: "none",
          background: `radial-gradient(ellipse 68% 36% at 50% 78%, rgba(255, 123, 0, ${(0.34 * warmPulse).toFixed(3)}) 0%, rgba(255, 92, 0, ${(0.14 * warmPulse).toFixed(3)}) 48%, rgba(255, 123, 0, 0) 80%)`,
        }}
      />

      {/* 2b. Glow biru-cyan sejuk (#5ce1e6) area tengah-atas (pusaran cahaya dingin) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          mixBlendMode: "screen",
          pointerEvents: "none",
          background: `radial-gradient(ellipse 62% 46% at 48% 36%, rgba(92, 225, 230, ${(0.32 * coolPulse).toFixed(3)}) 0%, rgba(62, 180, 225, ${(0.13 * coolPulse).toFixed(3)}) 50%, rgba(92, 225, 230, 0) 82%)`,
        }}
      />

      {/* Opsional lapisan redup tipis bila ada teks/kartu di atasnya */}
      {dimOverlayOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(5, 12, 22, ${dimOverlayOpacity})`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* 3. 45 partikel bara & cahaya naik melingkar sinusoidal (oranye -> cyan) */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {PARTICLES.map((p, idx) => {
          const progress = (p.startOffset + frame * p.riseSpeed) % 1;
          // Y bergerak dari bawah (~90% tinggi layar) ke atas (~4% tinggi layar)
          const baseYPct = 90 - progress * 86;
          const orbitY = Math.cos(frame * p.swayFreq + p.phase) * p.orbitAmpY;
          const swayX = Math.sin(frame * p.swayFreq + p.phase) * p.swayAmpX;

          // Transisi warna: oranye di sepertiga bawah -> cyan/biru muda di atas
          const color = interpolateColors(
            progress,
            [0.0, 0.28, 0.56, 1.0],
            ["#ff7b00", "#ffad42", "#5ce1e6", "#9beeff"]
          );

          // Fade in halus di pangkal bawah & memudar penuh sebelum tepi atas
          const edgeFade = interpolate(
            progress,
            [0.0, 0.08, 0.72, 0.96, 1.0],
            [0, 1, 0.9, 0, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const twinkle =
            0.62 + 0.38 * (0.5 + 0.5 * Math.sin(frame * p.twinkleFreq + p.phase));
          const opacity = edgeFade * twinkle;
          if (opacity <= 0.01) return null;

          const size = p.size * (0.85 + 0.25 * (1 - progress));
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${p.xPct}%`,
                top: `${baseYPct}%`,
                width: size,
                height: size,
                borderRadius: "50%",
                backgroundColor: progress > 0.45 ? "#e6fbff" : "#fff1c7",
                boxShadow: `0 0 ${size * 2.2}px ${size * 0.6}px ${color}, 0 0 ${size * 4.0}px ${size * 0.9}px ${color}`,
                transform: `translate(${swayX.toFixed(1)}px, ${orbitY.toFixed(1)}px)`,
                opacity,
              }}
            />
          );
        })}
      </div>

      {/* 4. Vignette gelap tipis di area bawah agar subtitle putih terang tajam */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `linear-gradient(180deg, rgba(6,13,24,0.34) 0%, rgba(6,13,24,0) 24%, rgba(6,13,24,0) 64%, rgba(6,13,24,${(bottomVignetteOpacity * 0.55).toFixed(2)}) 80%, rgba(6,13,24,${bottomVignetteOpacity.toFixed(2)}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

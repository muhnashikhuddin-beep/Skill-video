import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  interpolateColors,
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
 * Scene 02 — Api Panas Berubah Menjadi Api Dingin ("Bardan wa Salāman")
 * Melanjutkan video kobaran api public/958219472_1798884968553572.mp4 tanpa potongan
 * (startFrom = 240 @ 30fps ≈ 8.0s sumber, playbackRate 0.94 -> selesai di ~14.8s < 15.019s).
 * Filter CSS bertransisi halus menuju hue-rotate(190deg) saturate(0.85) brightness(0.9),
 * pendar biru-emerald lembut, serta partikel cahaya dingin yang melayang tenang.
 */
const COOL_PARTICLES = Array.from({ length: 34 }, (_, i) => ({
  x: random(`s02-cx-${i}`) * 100,
  y0: random(`s02-cy-${i}`) * 100,
  speed: 0.4 + random(`s02-cs-${i}`) * 0.85,
  size: 2.5 + random(`s02-cr-${i}`) * 5.5,
  swayAmp: 12 + random(`s02-ca-${i}`) * 26,
  swayFreq: 0.025 + random(`s02-cf-${i}`) * 0.035,
  phase: random(`s02-cp-${i}`) * Math.PI * 2,
}));

export const Scene02IbrahimFire: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Transformasi halus api panas -> api dingin sepanjang 3.6 detik pertama (0..108f)
  const coolT = interpolate(frame, [0, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: NIB1_MOTION.easeInOut,
  });

  const hueRotate = interpolate(coolT, [0, 1], [0, 190]);
  const saturate = interpolate(coolT, [0, 1], [1.0, 0.85]);
  const brightness = interpolate(coolT, [0, 1], [1.0, 0.9]);
  const flameOpacity = interpolate(coolT, [0, 1], [0.98, 0.64]);

  const bgColor = interpolateColors(coolT, [0, 1], ["#0b0705", "#06151b"]);
  const warmPulse = (0.72 + Math.sin(frame * 0.1) * 0.1) * (1 - coolT);
  const coolPulse = (0.68 + Math.sin(frame * 0.065) * 0.12) * coolT;

  const titleSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      {/* Pendar hangat awal yang meredup */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 90% 65% at 50% 68%, rgba(255, 118, 32, ${0.4 * warmPulse}) 0%, rgba(11, 7, 5, 0) 76%)`,
        }}
      />

      {/* Pendar biru-emerald sejuk yang muncul perlahan */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 92% 70% at 50% 62%, rgba(56, 209, 196, ${0.34 * coolPulse}) 0%, rgba(44, 152, 210, ${0.24 * coolPulse}) 42%, rgba(6, 21, 27, 0) 78%)`,
        }}
      />

      {/* Video Api Latar Hitam — melanjutkan exact frame dari Scene 01 */}
      <OffthreadVideo
        src={staticFile(NIB1_VIDEO_ASSETS.bonfireLoop)}
        muted
        playbackRate={0.94}
        startFrom={240}
        endAt={445}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          mixBlendMode: "screen",
          opacity: flameOpacity,
          filter: `hue-rotate(${hueRotate.toFixed(1)}deg) saturate(${saturate.toFixed(3)}) brightness(${brightness.toFixed(3)})`,
        }}
      />

      {/* Partikel cahaya dingin melayang tenang */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <radialGradient id="s02-cool-orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="1" />
            <stop offset="45%" stopColor="#6EE7E0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#6EE7E0" stopOpacity="0" />
          </radialGradient>
        </defs>
        {COOL_PARTICLES.map((p, i) => {
          const progress = ((frame * p.speed * 0.28 + p.y0) % 100) / 100;
          const y = 1720 - progress * 1440;
          const x =
            (p.x / 100) * 1080 + Math.sin(frame * p.swayFreq + p.phase) * p.swayAmp;
          const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.055 + p.phase));
          const alpha = Math.sin(progress * Math.PI) * twinkle * coolT * 0.85;
          if (alpha <= 0.02) return null;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={p.size * 2.4}
              fill="url(#s02-cool-orb)"
              opacity={alpha}
            />
          );
        })}
      </svg>

      {/* Vignette gelap lembut atas & bawah */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(6,21,27,0.68) 0%, rgba(6,21,27,0.12) 32%, rgba(6,21,27,0) 56%, rgba(6,21,27,0.52) 78%, rgba(6,21,27,0.88) 100%)",
        }}
      />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.ibrahimFire.number}
        sceneLabel={NIB1_SCENES.ibrahimFire.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 204,
          left: 80,
          right: 80,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 16}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 50,
            fontWeight: 700,
            color: "#FFF9EE",
            lineHeight: 1.24,
            textShadow: "0 4px 18px rgba(0,0,0,0.85)",
          }}
        >
          Keluar dengan{" "}
          <span style={{ color: NIB1_COLORS.coolCyan }}>Selamat</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: NIB1_FONTS.sans,
            fontSize: 25,
            fontWeight: 600,
            color: "rgba(220, 245, 250, 0.9)",
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}
        >
          Tanpa luka bakar sedikit pun di tengah lautan api
        </div>
      </div>
    </AbsoluteFill>
  );
};

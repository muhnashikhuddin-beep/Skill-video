import React from "react";
import {
  AbsoluteFill,
  Sequence,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KitabCameraHighlight } from "../../../components/KitabCameraHighlight";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_KUNANG_KITAB_START_SEC,
  NIB1_MOTION,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 07 — Logika Sains 1: Kunang-Kunang & Kitab Hal. 74 (101.20 -> 125.50s, 729f).
 * - 07a (101.20..113.50s): Malam tenang tanpa karakter & tanpa bola blur hijau besar;
 *   siluet rumput/daun di bawah + 28 kunang-kunang kecil berpendar kuning-hijau berkedip sinusoidal
 *   + 2 kunang-kunang sedikit lebih besar melintas lebih dekat.
 * - 07b (113.50..125.50s): KitabCameraHighlight Hal. 74 dengan padding putih atas-bawah rapi.
 */
const FIREFLIES = Array.from({ length: 28 }, (_, i) => ({
  baseX: 60 + random(`s07-fx-${i}`) * 960,
  baseY: 500 + random(`s07-fy-${i}`) * 980,
  ampX: 30 + random(`s07-fax-${i}`) * 90,
  ampY: 18 + random(`s07-fay-${i}`) * 58,
  freqX: 0.012 + random(`s07-ffx-${i}`) * 0.02,
  freqY: 0.016 + random(`s07-ffy-${i}`) * 0.026,
  blinkFreq: 0.055 + random(`s07-fb-${i}`) * 0.08,
  phase: random(`s07-fp-${i}`) * Math.PI * 2,
  coreR: 3.2 + random(`s07-fr-${i}`) * 2.8,
  haloR: 16 + random(`s07-fh-${i}`) * 14,
}));

const HERO_FIREFLIES = [
  {
    baseX: 340,
    baseY: 860,
    ampX: 165,
    ampY: 75,
    freqX: 0.016,
    freqY: 0.021,
    blinkFreq: 0.075,
    phase: 0.4,
    coreR: 7.5,
    haloR: 40,
  },
  {
    baseX: 740,
    baseY: 1020,
    ampX: 150,
    ampY: 68,
    freqX: 0.014,
    freqY: 0.024,
    blinkFreq: 0.068,
    phase: 2.3,
    coreR: 6.8,
    haloR: 36,
  },
];

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: 35 + random(`s07-sx-${i}`) * 1010,
  y: 90 + random(`s07-sy-${i}`) * 640,
  r: 1.2 + random(`s07-sr-${i}`) * 1.9,
  phase: random(`s07-sp-${i}`) * Math.PI * 2,
}));

const GRASS_BLADES = Array.from({ length: 42 }, (_, i) => {
  const x = i * 27 - 10;
  const h = 110 + random(`s07-gh-${i}`) * 210;
  const lean = (random(`s07-gl-${i}`) - 0.5) * 44;
  const w = 14 + random(`s07-gw-${i}`) * 18;
  const swayAmp = 6 + random(`s07-gs-${i}`) * 10;
  const phase = random(`s07-gp-${i}`) * Math.PI * 2;
  return { x, h, lean, w, swayAmp, phase };
});

export const Scene07Kunang: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.kunang.startSec + frame / fps;

  const kitabStartFrame = Math.round(
    (NIB1_KUNANG_KITAB_START_SEC - NIB1_SCENES.kunang.startSec) * fps
  ); // 369f
  const isKitabPhase = frame >= kitabStartFrame;

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      {!isKitabPhase ? (
        <AbsoluteFill
          style={{
            overflow: "hidden",
            background:
              "linear-gradient(180deg, #071019 0%, #0D1E2B 45%, #0F2622 76%, #07110D 100%)",
          }}
        >
          {/* Pendar bulan lembut di kanan atas (tanpa banding) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 75% 52% at 76% 18%, rgba(168, 210, 232, 0.16) 0%, rgba(13, 30, 43, 0) 70%)",
            }}
          />

          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <defs>
              <radialGradient id="s07-firefly-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FAFFBE" stopOpacity="1" />
                <stop offset="28%" stopColor="#D6FF6B" stopOpacity="0.82" />
                <stop offset="65%" stopColor="#8FD44A" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#8FD44A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Bintang malam */}
            {STARS.map((s, idx) => (
              <circle
                key={`st-${idx}`}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#EBF6FF"
                opacity={0.25 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.045 + s.phase))}
              />
            ))}

            {/* 28 kunang-kunang kecil di kejauhan/tengah */}
            {FIREFLIES.map((f, idx) => {
              const cx =
                f.baseX +
                Math.sin(frame * f.freqX + f.phase) * f.ampX +
                Math.cos(frame * f.freqX * 0.55 + f.phase) * 20;
              const cy =
                f.baseY +
                Math.cos(frame * f.freqY + f.phase) * f.ampY +
                Math.sin(frame * f.freqY * 0.5 + f.phase) * 14;
              const blink = Math.pow(
                0.5 + 0.5 * Math.sin(frame * f.blinkFreq + f.phase * 1.3),
                1.8
              );
              return (
                <g key={`ff-${idx}`} opacity={0.22 + 0.78 * blink}>
                  <circle cx={cx} cy={cy} r={f.haloR * (0.75 + 0.35 * blink)} fill="url(#s07-firefly-halo)" />
                  <circle cx={cx} cy={cy} r={f.coreR} fill="#FFFDE0" />
                </g>
              );
            })}

            {/* Siluet rumput & dedaunan malam lapisan belakang */}
            <path
              d="M0,1560 Q280,1495 540,1535 T1080,1525 L1080,1920 L0,1920 Z"
              fill="#091812"
            />
            {GRASS_BLADES.slice(0, 22).map((b, idx) => {
              const sway = Math.sin(frame * 0.03 + b.phase) * b.swayAmp;
              const baseY = 1660;
              const tipX = b.x + b.lean + sway;
              const tipY = baseY - b.h * 0.85;
              return (
                <path
                  key={`gb-${idx}`}
                  d={`M ${b.x - b.w * 0.5} ${baseY} Q ${b.x + sway * 0.35} ${baseY - b.h * 0.45} ${tipX} ${tipY} Q ${b.x + b.w * 0.25 + sway * 0.35} ${baseY - b.h * 0.45} ${b.x + b.w * 0.5} ${baseY} Z`}
                  fill="#0B1F17"
                  opacity={0.9}
                />
              );
            })}

            {/* 2 kunang-kunang sedikit lebih besar melintas lebih dekat (foreground) */}
            {HERO_FIREFLIES.map((f, idx) => {
              const cx =
                f.baseX + Math.sin(frame * f.freqX + f.phase) * f.ampX;
              const cy =
                f.baseY + Math.cos(frame * f.freqY + f.phase * 1.1) * f.ampY;
              const blink =
                0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * f.blinkFreq + f.phase));
              return (
                <g key={`hff-${idx}`} opacity={0.55 + 0.45 * blink}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={f.haloR * (0.85 + 0.25 * blink)}
                    fill="url(#s07-firefly-halo)"
                  />
                  {/* Siluet sayap halus kunang-kunang dekat */}
                  <ellipse
                    cx={cx - 8}
                    cy={cy - 5}
                    rx={10}
                    ry={4}
                    transform={`rotate(${-24 + Math.sin(frame * 0.8 + idx) * 18} ${cx - 8} ${cy - 5})`}
                    fill="rgba(230, 255, 195, 0.28)"
                  />
                  <ellipse
                    cx={cx + 8}
                    cy={cy - 5}
                    rx={10}
                    ry={4}
                    transform={`rotate(${24 - Math.sin(frame * 0.8 + idx) * 18} ${cx + 8} ${cy - 5})`}
                    fill="rgba(230, 255, 195, 0.28)"
                  />
                  <circle cx={cx} cy={cy} r={f.coreR} fill="#FFFEE8" />
                </g>
              );
            })}

            {/* Siluet rumput & dedaunan malam lapisan depan */}
            {GRASS_BLADES.slice(18).map((b, idx) => {
              const sway = Math.sin(frame * 0.036 + b.phase) * b.swayAmp;
              const baseY = 1790;
              const tipX = b.x + b.lean + sway;
              const tipY = baseY - b.h;
              return (
                <path
                  key={`gf-${idx}`}
                  d={`M ${b.x - b.w * 0.65} ${baseY + 40} Q ${b.x + sway * 0.4} ${baseY - b.h * 0.5} ${tipX} ${tipY} Q ${b.x + b.w * 0.35 + sway * 0.4} ${baseY - b.h * 0.5} ${b.x + b.w * 0.65} ${baseY + 40} Z`}
                  fill="#06110C"
                />
              );
            })}
            <rect x="0" y="1760" width="1080" height="160" fill="#050E0A" />
          </svg>

          {/* Vignette gelap lembut bawah agar subtitle putih terang sangat tajam */}
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              background:
                "linear-gradient(180deg, rgba(7,16,25,0.48) 0%, rgba(7,16,25,0) 32%, rgba(5,14,10,0) 64%, rgba(5,14,10,0.82) 100%)",
            }}
          />

          <FullScreenHeader
            sceneNumber={NIB1_SCENES.kunang.number}
            sceneLabel={NIB1_SCENES.kunang.label}
            tone="dark"
          />

          <div
            style={{
              position: "absolute",
              top: 224,
              left: 80,
              right: 80,
              opacity: titleSpring,
              transform: `translateY(${(1 - titleSpring) * 16}px)`,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontFamily: NIB1_FONTS.sans,
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: NIB1_COLORS.fireflyGlow,
              }}
            >
              Logika Sains Syaikh Husain al-Jisr
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.serif,
                fontSize: 48,
                fontWeight: 700,
                color: "#FFF9EE",
                lineHeight: 1.24,
                textShadow: "0 4px 16px rgba(0,0,0,0.85)",
              }}
            >
              Cahaya Terang Tidak Selalu Membakar
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                color: "rgba(224, 245, 200, 0.88)",
              }}
            >
              Contoh alam: cahaya dingin kunang-kunang (zat fosfor)
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <>
          <EditorialBackground />
          <FullScreenHeader
            sceneNumber={NIB1_SCENES.kunang.number}
            sceneLabel="Kitab Al-Hushun Al-Hamidiyah • Hal. 74"
            tone="light"
          />
          <Sequence from={kitabStartFrame}>
            <KitabCameraHighlight
              image={NIB1_KITAB_ASSETS.kunangIbarot}
              aspectRatio={NIB1_KITAB_ASSETS.kunangAspect}
              highlights={[...NIB1_KITAB_ASSETS.kunangHighlights]}
              absTimeSec={absSec}
              headerTitle="Kitab Al-Hushun Al-Hamidiyah (Hlm. 74)"
              coverImage={NIB1_KITAB_ASSETS.coverHusun}
              footerBadge="Cahaya kunang-kunang (zat fosfor) menyala terang di malam hari, namun dingin dan tidak membakar."
              scanPaddingY={22}
              scanPaddingX={16}
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

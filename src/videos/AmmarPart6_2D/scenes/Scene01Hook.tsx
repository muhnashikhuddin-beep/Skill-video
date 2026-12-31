import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanonicalCharacter } from "../components/CanonicalCharacter";
import { Companion2D } from "../components/Companion2D";
import { DesertHorizon } from "../components/EditorialProps";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 01 — Hook Full Layar (0.00 -> 7.25s, 218 frames):
 * Tanpa kertas lucek & tanpa bingkai kartu!
 * Perbandingan 1× bata (sahabat lain) vs 2× bata (Ammar — menggunakan aset kanonis ammar.svg).
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  const ammarEnter = spring({
    frame: frame - 82,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const walkCycle = frame * 0.16;
  const runCycle = frame * 0.36;

  const sahabatX = interpolate(frame, [0, 218], [95, 290], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ammarX = interpolate(frame, [80, 218], [-80, 405], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const blinkSahabat = frame % 95 >= 88 && frame % 95 <= 92 ? 1 : 0;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #D9E5E0 0%, #EFE9DA 49%, #DFCEAC 49.2%, #F4E7C9 76%, #D7BF94 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Lapisan horizon atas & bawah full-bleed */}
      <div style={{ position: "absolute", top: 680, left: 0, right: 0 }}>
        <DesertHorizon scrollX={frame * 1.4} height={260} />
      </div>
      <div style={{ position: "absolute", bottom: 330, left: 0, right: 0 }}>
        <DesertHorizon scrollX={frame * 4.0} height={240} />
      </div>
      {/* Tanah bawah penuh sampai tepi */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 332,
          backgroundColor: "#D7BF94",
        }}
      />

      {/* Garis pembagi editorial tipis di antara 2 jalur */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 938,
          height: 4,
          backgroundColor: AP6_COLORS.text,
          opacity: 0.72,
        }}
      />

      {/* Header & judul pembuka */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.hook.number}
        sceneLabel={AP6_SCENES.hook.label}
        sceneStartFrame={AP6_SCENES.hook.from}
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 18}px)`,
          }}
        >
          <div
            style={{
              alignSelf: "flex-start",
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(44, 94, 79, 0.12)",
              border: `1.5px solid ${AP6_COLORS.accent}`,
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: AP6_COLORS.accent,
              textTransform: "uppercase",
            }}
          >
            Kisah Sahabat · Seri 2D
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.hookTitle,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: AP6_COLORS.text,
            }}
          >
            Satu Bata vs{" "}
            <span style={{ color: AP6_COLORS.clay }}>Dua Bata</span>
          </h1>
        </div>
      </FullScreenHeader>

      {/* ── Jalur 1 (Atas): Sahabat lain berjalan membawa 1 bata ── */}
      <div
        style={{
          position: "absolute",
          top: 440,
          right: 78,
          padding: "10px 22px",
          borderRadius: 14,
          backgroundColor: "rgba(253, 252, 249, 0.92)",
          border: `1.5px solid ${AP6_COLORS.borderStrong}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ fontFamily: AP6_FONTS.serif, fontSize: 42, fontWeight: 700, color: AP6_COLORS.text, lineHeight: 1 }}>
          1×
        </span>
        <span style={{ fontFamily: AP6_FONTS.sans, fontSize: 22, fontWeight: 600, color: AP6_COLORS.textSecondary, lineHeight: 1.2 }}>
          Sahabat lain
          <br />
          bawa 1 bata
        </span>
      </div>

      {/* Tumpukan dinding bata jalur 1 */}
      <svg
        width={180}
        height={180}
        viewBox="0 0 180 180"
        style={{ position: "absolute", right: 48, top: 752 }}
      >
        {[0, 1, 2, 3].map((row) =>
          [0, 1].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 62 + (row % 2) * 16}
              y={132 - row * 28}
              width={56}
              height={24}
              rx={3}
              fill={AP6_COLORS.clay}
              stroke={AP6_COLORS.text}
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          transform: `translateX(${sahabatX}px)`,
        }}
      >
        <Companion2D
          role="sahabat"
          pose="walk-1brick"
          cycleRad={walkCycle}
          blink={blinkSahabat}
          width={265}
        />
      </div>

      {/* ── Jalur 2 (Bawah): Ammar (kanonis ammar.svg!) berlari membawa 2 bata ── */}
      <div
        style={{
          position: "absolute",
          top: 978,
          left: 78,
          padding: "12px 24px",
          borderRadius: 14,
          backgroundColor: AP6_COLORS.accent,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: interpolate(frame, [70, 92], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <span style={{ fontFamily: AP6_FONTS.serif, fontSize: 44, fontWeight: 700, color: AP6_COLORS.highlight, lineHeight: 1 }}>
          2×
        </span>
        <span style={{ fontFamily: AP6_FONTS.sans, fontSize: 22, fontWeight: 600, color: "#FFFDF8", lineHeight: 1.2 }}>
          Ammar bin Yasir
          <br />
          berlari bawa 2 bata
        </span>
      </div>

      {/* Tumpukan dinding Masjid Nabawi jalur Ammar (lebih tinggi) */}
      <svg
        width={210}
        height={240}
        viewBox="0 0 210 240"
        style={{ position: "absolute", right: 36, top: 1285 }}
      >
        {[0, 1, 2, 3, 4, 5].map((row) =>
          [0, 1].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 68 + (row % 2) * 18}
              y={188 - row * 28}
              width={62}
              height={24}
              rx={3}
              fill={row >= 4 ? AP6_COLORS.highlight : AP6_COLORS.clay}
              stroke={AP6_COLORS.text}
              strokeWidth={2}
            />
          ))
        )}
      </svg>

      {/* Garis kecepatan lari */}
      {frame >= 86 && (
        <svg
          width={260}
          height={140}
          viewBox="0 0 260 140"
          style={{
            position: "absolute",
            top: 1265,
            left: Math.max(0, ammarX - 180),
            pointerEvents: "none",
          }}
        >
          {[22, 62, 102].map((ly, idx) => {
            const shift = (frame * 14 + idx * 35) % 80;
            return (
              <line
                key={ly}
                x1={10 + shift * 0.5}
                y1={ly}
                x2={135 + (idx % 2) * 35}
                y2={ly}
                stroke={AP6_COLORS.clay}
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.48 - idx * 0.08}
              />
            );
          })}
        </svg>
      )}

      {/* Karakter kanonis Ammar bin Yasir + 2 bata di depan */}
      <div
        style={{
          position: "absolute",
          top: 1052,
          left: 0,
          opacity: interpolate(frame, [70, 92], [0.15, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateX(${ammarX}px) translateY(${(1 - ammarEnter) * 16}px)`,
        }}
      >
        <div style={{ position: "relative" }}>
          <CanonicalCharacter
            id="ammar"
            height={480}
            flipX={-1}
            tiltDeg={7 + Math.sin(runCycle) * 2.5}
            bobY={-Math.abs(Math.sin(runCycle)) * 16}
            scaleY={1 + Math.sin(runCycle * 2) * 0.025}
          />
          {/* Dua bata tanah liat yang dibawa Ammar */}
          <svg
            width={118}
            height={78}
            viewBox="0 0 118 78"
            style={{
              position: "absolute",
              right: -26,
              top: 205 - Math.abs(Math.sin(runCycle)) * 12,
              overflow: "visible",
            }}
          >
            <g transform="rotate(-4 59 39)">
              <rect x={8} y={36} width={96} height={32} rx={4} fill={AP6_COLORS.clay} stroke={AP6_COLORS.text} strokeWidth={3} />
              <rect x={14} y={41} width={84} height={8} rx={2} fill="#CC8459" opacity={0.75} />
              <rect x={12} y={4} width={96} height={32} rx={4} fill={AP6_COLORS.clay} stroke={AP6_COLORS.text} strokeWidth={3} />
              <rect x={18} y={9} width={84} height={8} rx={2} fill="#CC8459" opacity={0.75} />
            </g>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

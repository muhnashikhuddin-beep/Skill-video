import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { DesertHorizon } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 01 — Hook (0.00 -> 7.25s, 218 frames):
 * Perbandingan animasi 2D: Sahabat berjalan membawa 1 bata vs Ammar berlari membawa 2 bata.
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  const ammarEnter = spring({
    frame: frame - 82, // mulai muncul menjelang "Ammar justru berlari..." (~3.20s -> ~96f)
    fps,
    config: AP6_MOTION.springCalm,
  });

  // Gerak jalan santai sahabat (1 bata) & lari cepat Ammar (2 bata)
  const walkCycle = frame * 0.14;
  const runCycle = frame * 0.34;

  const sahabatX = interpolate(frame, [0, 218], [90, 260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ammarX = interpolate(frame, [80, 218], [-20, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeOut,
  });

  const scroll1 = frame * 1.4;
  const scroll2 = frame * 4.2;

  const blinkSahabat = frame % 95 >= 88 && frame % 95 <= 92 ? 1 : 0;
  const blinkAmmar = frame % 84 >= 76 && frame % 84 <= 80 ? 1 : 0;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.hook.number}
      sceneLabel={AP6_SCENES.hook.label}
      sceneStartFrame={AP6_SCENES.hook.from}
      sceneDurationInFrames={AP6_SCENES.hook.durationInFrames}
      align="space-between"
    >
      {/* Judul pembuka editorial */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          transform: `translateY(${(1 - titleSpring) * 18}px)`,
          opacity: titleSpring,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            padding: "7px 18px",
            borderRadius: 999,
            backgroundColor: AP6_COLORS.accentSoft,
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
        <div
          style={{
            width: 112,
            height: 4,
            backgroundColor: AP6_COLORS.highlight,
            borderRadius: 2,
          }}
        />
      </div>

      {/* Dua jalur perbandingan animasi 2D */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 34,
          marginTop: 18,
          marginBottom: 14,
        }}
      >
        {/* Jalur 1: Sahabat lain (1 bata, berjalan tenang) */}
        <div
          style={{
            position: "relative",
            height: 365,
            borderRadius: 20,
            backgroundColor: AP6_COLORS.surface,
            border: `1.5px solid ${AP6_COLORS.border}`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end" }}>
            <DesertHorizon scrollX={scroll1} height={155} />
          </div>

          {/* Tumpukan dinding bata tujuan di sisi kanan */}
          <svg
            width={150}
            height={170}
            viewBox="0 0 150 170"
            style={{ position: "absolute", right: 20, bottom: 26, opacity: 0.72 }}
          >
            {[0, 1, 2, 3].map((row) =>
              [0, 1].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={28 + col * 54 + (row % 2) * 14}
                  y={128 - row * 24}
                  width={48}
                  height={20}
                  rx={3}
                  fill={AP6_COLORS.clay}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                />
              ))
            )}
            <path d="M 10 152 L 145 152" stroke={AP6_COLORS.text} strokeWidth={2.2} />
          </svg>

          {/* Label badge 1 Bata */}
          <div
            style={{
              position: "absolute",
              top: 22,
              right: 26,
              padding: "10px 22px",
              borderRadius: 12,
              backgroundColor: AP6_COLORS.surfaceMuted,
              border: `1.5px solid ${AP6_COLORS.borderStrong}`,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                fontFamily: AP6_FONTS.serif,
                fontSize: 40,
                fontWeight: 700,
                color: AP6_COLORS.text,
                lineHeight: 1,
              }}
            >
              1×
            </span>
            <span
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: 22,
                fontWeight: 600,
                color: AP6_COLORS.textSecondary,
                lineHeight: 1.15,
              }}
            >
              Sahabat lain
              <br />
              memanggul 1 bata
            </span>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 6,
              left: 0,
              transform: `translateX(${sahabatX}px)`,
            }}
          >
            <Companion2D
              role="sahabat"
              pose="walk-1brick"
              cycleRad={walkCycle}
              blink={blinkSahabat}
              width={215}
            />
          </div>
        </div>

        {/* Jalur 2: Ammar bin Yasir (2 bata, berlari semangat) */}
        <div
          style={{
            position: "relative",
            height: 410,
            borderRadius: 20,
            backgroundColor: AP6_COLORS.highlightSoft,
            border: `2.5px solid ${AP6_COLORS.highlight}`,
            overflow: "hidden",
            opacity: interpolate(frame, [74, 96], [0.22, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translateY(${(1 - ammarEnter) * 16}px)`,
          }}
        >
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end" }}>
            <DesertHorizon scrollX={scroll2} height={175} />
          </div>

          {/* Tumpukan dinding Masjid Nabawi lebih tinggi di jalur Ammar */}
          <svg
            width={180}
            height={220}
            viewBox="0 0 180 220"
            style={{ position: "absolute", right: 16, bottom: 28, opacity: 0.85 }}
          >
            {[0, 1, 2, 3, 4, 5].map((row) =>
              [0, 1].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={34 + col * 58 + (row % 2) * 16}
                  y={170 - row * 24}
                  width={52}
                  height={20}
                  rx={3}
                  fill={row >= 4 ? AP6_COLORS.highlight : AP6_COLORS.clay}
                  stroke={AP6_COLORS.text}
                  strokeWidth={2}
                />
              ))
            )}
            <path d="M 10 194 L 170 194" stroke={AP6_COLORS.text} strokeWidth={2.4} />
          </svg>

          {/* Label badge 2 Bata */}
          <div
            style={{
              position: "absolute",
              top: 22,
              left: 26,
              padding: "12px 24px",
              borderRadius: 14,
              backgroundColor: AP6_COLORS.accent,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span
              style={{
                fontFamily: AP6_FONTS.serif,
                fontSize: 44,
                fontWeight: 700,
                color: AP6_COLORS.highlight,
                lineHeight: 1,
              }}
            >
              2×
            </span>
            <span
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: 22,
                fontWeight: 600,
                color: "#FFFDF8",
                lineHeight: 1.15,
              }}
            >
              Ammar bin Yasir
              <br />
              berlari bawa 2 bata
            </span>
          </div>

          {/* Garis gerak kecepatan deterministik */}
          {frame >= 86 && (
            <svg
              width={260}
              height={120}
              viewBox="0 0 260 120"
              style={{
                position: "absolute",
                bottom: 92,
                left: Math.max(10, ammarX - 180),
                pointerEvents: "none",
              }}
            >
              {[18, 52, 86].map((ly, idx) => {
                const dashShift = (frame * 12 + idx * 35) % 80;
                return (
                  <line
                    key={ly}
                    x1={10 + dashShift * 0.5}
                    y1={ly}
                    x2={120 + (idx % 2) * 35}
                    y2={ly}
                    stroke={AP6_COLORS.clay}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    opacity={0.45 - idx * 0.08}
                  />
                );
              })}
            </svg>
          )}

          {/* Kepulan debu langkah lari */}
          {frame >= 86 && (
            <svg
              width={110}
              height={60}
              viewBox="0 0 110 60"
              style={{
                position: "absolute",
                bottom: 14,
                left: Math.max(0, ammarX - 30),
                pointerEvents: "none",
              }}
            >
              <circle
                cx={46 - (frame % 18) * 1.4}
                cy={40 - (frame % 18) * 0.7}
                r={10 + (frame % 18) * 0.55}
                fill={AP6_COLORS.dust}
                opacity={Math.max(0, 0.7 - (frame % 18) * 0.038)}
              />
              <circle
                cx={72 - ((frame + 9) % 18) * 1.3}
                cy={44 - ((frame + 9) % 18) * 0.6}
                r={8 + ((frame + 9) % 18) * 0.45}
                fill={AP6_COLORS.sandDark}
                opacity={Math.max(0, 0.58 - ((frame + 9) % 18) * 0.03)}
              />
            </svg>
          )}

          <div
            style={{
              position: "absolute",
              bottom: 6,
              left: 0,
              transform: `translateX(${ammarX}px)`,
            }}
          >
            <Companion2D
              role="ammar"
              pose="run-2bricks"
              cycleRad={runCycle}
              blink={blinkAmmar}
              width={245}
            />
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

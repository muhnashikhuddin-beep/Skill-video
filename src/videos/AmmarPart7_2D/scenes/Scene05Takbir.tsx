import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../Background";
import { SceneFrame } from "../SceneFrame";
import {
  AP7_ARABIC_STYLE,
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 05 — Takbir & Kerinduan Berjumpa Kekasih (50.47 -> 65.27s, 444 frames).
 * Latar kertas editorial bersih dengan sinar emas (tanpa menggambarkan sosok Nabi ﷺ).
 * - Intro (0–92f / 50.47–53.55s): "Usai meneguknya, ia mengucap:"
 * - Takbir & kalimat rindu (92–252f / 53.55–58.85s): اللَّهُ أَكْبَرُ · الْيَوْمَ أَلْقَى الْأَحِبَّةَ
 * - Terjemahan (252–444f / 58.85–65.27s): "Hari ini aku berjumpa para kekasih..."
 */
export const Scene05Takbir: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isTranslation = frame >= 252;
  const showTakbir = frame >= 76; // ~53.0s
  const showLonging = frame >= 134; // ~54.9s

  const takbirSpring = spring({
    frame: Math.max(0, frame - 76),
    fps,
    config: AP7_MOTION.springPop,
  });
  const longingSpring = spring({
    frame: Math.max(0, frame - 134),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const trSpring = spring({
    frame: Math.max(0, frame - 252),
    fps,
    config: AP7_MOTION.springCalm,
  });

  const rayRotate = interpolate(frame, [0, 444], [0, 18]);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Background />
      <SceneFrame
        sceneNumber={AP7_SCENES.takbir.number}
        sceneLabel={AP7_SCENES.takbir.label}
        sceneStartFrame={AP7_SCENES.takbir.from}
        sceneDurationInFrames={AP7_SCENES.takbir.durationInFrames}
        align="space-between"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span
            style={{
              fontFamily: AP7_FONTS.sans,
              fontSize: AP7_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: AP7_COLORS.highlightText,
            }}
          >
            Kalimat Terakhir Ammar bin Yasir
          </span>
          <div
            style={{
              width: 96,
              height: 3.5,
              backgroundColor: AP7_COLORS.highlight,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 30,
            flex: 1,
          }}
        >
          {/* Ikon sinar cahaya emas (melambangkan kerinduan bertemu Rasulullah ﷺ tanpa penggambaran) */}
          <svg
            width={220}
            height={220}
            viewBox="0 0 220 220"
            style={{ overflow: "visible" }}
          >
            <g transform={`translate(110 110) rotate(${rayRotate})`}>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                (ang, idx) => (
                  <line
                    key={ang}
                    x1={0}
                    y1={-56}
                    x2={0}
                    y2={idx % 2 === 0 ? -98 : -80}
                    transform={`rotate(${ang})`}
                    stroke={AP7_COLORS.highlight}
                    strokeWidth={idx % 2 === 0 ? 4.5 : 2.5}
                    strokeLinecap="round"
                    opacity={0.48 + Math.sin(frame * 0.08 + idx) * 0.22}
                  />
                )
              )}
            </g>
            <circle cx={110} cy={110} r={46} fill="#F5E5B8" opacity={0.8} />
            <circle cx={110} cy={110} r={30} fill={AP7_COLORS.highlight} opacity={0.55} />
            <circle cx={110} cy={110} r={16} fill="#FFFDF6" />
          </svg>

          {!isTranslation ? (
            <div
              style={{
                width: "100%",
                padding: "42px 32px",
                borderRadius: 24,
                backgroundColor: AP7_COLORS.surface,
                border: `2.5px solid ${AP7_COLORS.highlight}`,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {showTakbir ? (
                <div
                  style={{
                    ...AP7_ARABIC_STYLE,
                    fontSize: 78,
                    fontWeight: 700,
                    color: AP7_COLORS.accent,
                    opacity: takbirSpring,
                    transform: `scale(${0.9 + takbirSpring * 0.1})`,
                  }}
                >
                  اللَّهُ أَكْبَرُ!
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: AP7_FONTS.serif,
                    fontSize: 40,
                    fontWeight: 600,
                    color: AP7_COLORS.textSecondary,
                    padding: "24px 0",
                  }}
                >
                  Usai meneguk seteguk susu itu…
                </div>
              )}

              {showLonging && (
                <div
                  style={{
                    ...AP7_ARABIC_STYLE,
                    fontSize: 54,
                    fontWeight: 700,
                    color: AP7_COLORS.text,
                    opacity: longingSpring,
                    paddingTop: 14,
                    borderTop: `1.5px solid ${AP7_COLORS.border}`,
                  }}
                >
                  الْيَوْمَ أَلْقَى الْأَحِبَّةَ، مُحَمَّدًا وَحِزْبَهُ
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                padding: "40px 36px",
                borderRadius: 24,
                backgroundColor: AP7_COLORS.surface,
                border: `2.5px solid ${AP7_COLORS.accent}`,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: trSpring,
                transform: `translateY(${(1 - trSpring) * 14}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: AP7_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: AP7_COLORS.highlightText,
                }}
              >
                Artinya
              </span>
              <p
                style={{
                  margin: 0,
                  fontFamily: AP7_FONTS.serif,
                  fontSize: 44,
                  fontWeight: 600,
                  lineHeight: 1.42,
                  color: AP7_COLORS.text,
                }}
              >
                “Hari ini aku berjumpa para kekasih:{" "}
                <span style={{ color: AP7_COLORS.accent, fontWeight: 700 }}>
                  Muhammad{" "}
                  <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.2em" }}>
                    ﷺ
                  </span>
                </span>{" "}
                dan golongannya.”
              </p>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "center", paddingTop: 8 }}>
          <span
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              backgroundColor: AP7_COLORS.surfaceMuted,
              border: `1.5px solid ${AP7_COLORS.borderStrong}`,
              fontFamily: AP7_FONTS.sans,
              fontSize: 24,
              fontWeight: 600,
              color: AP7_COLORS.textSecondary,
            }}
          >
            Shifat ash-Shafwah · Al-Bidayah wan-Nihayah
          </span>
        </div>
      </SceneFrame>
    </div>
  );
};

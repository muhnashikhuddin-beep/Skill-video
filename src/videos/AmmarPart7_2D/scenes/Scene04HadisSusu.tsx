import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MilkBowl } from "../../AmmarPart6_2D/components/EditorialProps";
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
 * Scene 04 — Sabda Nabi Tentang Susu Terakhir (29.97 -> 50.47s, 615 frames).
 * Memakai latar kertas editorial bersih (khusus adegan kutipan hadis/tasyjir).
 * Fase 1 (local 0–346f / 29.97–41.50s): Lafaz Arab Amiri Bold RTL bertahap.
 * Fase 2 (local 346–615f / 41.50–50.47s): Kartu terjemahan rapi + sumber Musnad Ahmad.
 */
export const Scene04HadisSusu: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isArabicPhase = frame < 346;

  // Sub-frase Arab sinkron dengan jeda RMS 30.25 -> 32.20 -> 36.25 -> 41.05s
  const showPart2 = frame >= 76; // ~32.5s
  const showPart3 = frame >= 198; // ~36.6s

  const cardSpring = spring({
    frame: Math.max(0, frame - (isArabicPhase ? 6 : 348)),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const part2Spring = spring({
    frame: Math.max(0, frame - 76),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const part3Spring = spring({
    frame: Math.max(0, frame - 198),
    fps,
    config: AP7_MOTION.springCalm,
  });

  const ripplePhase = (frame / fps) * 0.65;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Background />
      <SceneFrame
        sceneNumber={AP7_SCENES.hadisSusu.number}
        sceneLabel={AP7_SCENES.hadisSusu.label}
        sceneStartFrame={AP7_SCENES.hadisSusu.from}
        sceneDurationInFrames={AP7_SCENES.hadisSusu.durationInFrames}
        align="space-between"
      >
        {/* Header hadis */}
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
            Sabda Nabi{" "}
            <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.3em" }}>
              ﷺ
            </span>{" "}
            yang Diingat Ammar
          </span>
          <div
            style={{
              width: 96,
              height: 3.5,
              backgroundColor: AP7_COLORS.highlight,
            }}
          />
        </div>

        {/* Ilustrasi mangkuk susu bercahaya di atas kartu */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 32,
            flex: 1,
          }}
        >
          <div
            style={{
              transform: `scale(${0.92 + Math.sin(frame * 0.06) * 0.025})`,
            }}
          >
            <MilkBowl
              size={250}
              ripplePhase={ripplePhase}
              glowOpacity={0.72}
            />
          </div>

          {isArabicPhase ? (
            <div
              style={{
                width: "100%",
                padding: "36px 32px",
                borderRadius: 24,
                backgroundColor: AP7_COLORS.surface,
                border: `2.5px solid ${AP7_COLORS.highlight}`,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: cardSpring,
                transform: `translateY(${(1 - cardSpring) * 14}px)`,
              }}
            >
              <div
                style={{
                  ...AP7_ARABIC_STYLE,
                  fontSize: 50,
                  fontWeight: 700,
                  color: AP7_COLORS.text,
                }}
              >
                اِئْتُونِي بِشَرْبَةِ لَبَنٍ،
              </div>

              {showPart2 && (
                <div
                  style={{
                    ...AP7_ARABIC_STYLE,
                    fontSize: 44,
                    fontWeight: 700,
                    color: AP7_COLORS.textSecondary,
                    opacity: part2Spring,
                  }}
                >
                  فَإِنَّ رَسُولَ اللَّهِ ﷺ قَالَ لِي:
                </div>
              )}

              {showPart3 && (
                <div
                  style={{
                    ...AP7_ARABIC_STYLE,
                    fontSize: 50,
                    fontWeight: 700,
                    color: AP7_COLORS.accent,
                    opacity: part3Spring,
                    paddingTop: 10,
                    borderTop: `1.5px solid ${AP7_COLORS.border}`,
                  }}
                >
                  إِنَّ آخِرَ شَرْبَةٍ تَشْرَبُهَا مِنَ الدُّنْيَا شَرْبَةُ لَبَنٍ
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                padding: "38px 36px",
                borderRadius: 24,
                backgroundColor: AP7_COLORS.surface,
                border: `2.5px solid ${AP7_COLORS.accent}`,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: cardSpring,
                transform: `translateY(${(1 - cardSpring) * 14}px)`,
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
                  fontSize: 40,
                  fontWeight: 600,
                  lineHeight: 1.45,
                  color: AP7_COLORS.text,
                }}
              >
                “Berikan aku minuman susu, karena Rasulullah{" "}
                <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.22em" }}>
                  ﷺ
                </span>{" "}
                bersabda bahwa minuman terakhirku di dunia adalah{" "}
                <span style={{ color: AP7_COLORS.accent, fontWeight: 700 }}>
                  susu
                </span>
                .”
              </p>
            </div>
          )}
        </div>

        {/* Rujukan kitab di bawah kartu */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            paddingTop: 8,
          }}
        >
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
            HR. Ahmad · Ath-Thabaqat al-Kubra (Ibnu Sa‘ad)
          </span>
        </div>
      </SceneFrame>
    </div>
  );
};

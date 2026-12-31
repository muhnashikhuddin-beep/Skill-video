import { Worker } from "./Scene06Bilal";
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BannerProp, MilkBowl, RewardScales } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_ARABIC_STYLE,
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 03 — Nubuat Agung (17.50 -> 40.00s, 675 frames).
 * Fase 1 (local 0 -> 295 / abs 17.50 -> 27.33s): Lafaz Arab Amiri Bold RTL + ikon SVG hidup.
 * Fase 2 (local 307 -> 675 / abs 27.75 -> 40.00s): 3 kartu terjemahan & ilustrasi menyala bergantian.
 */
export const Scene03Nubuat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timings lokal (scene mulai 17.50s = frame 525):
  // - Clause 1 Arabic: 18.00 -> 20.70s (local 15 -> 96)
  // - Clause 2 Arabic: 21.30 -> 24.05s (local 114 -> 196)
  // - Clause 3 Arabic: 24.75 -> 27.05s (local 218 -> 286)
  // - Translation 1:   27.75 -> 32.75s (local 308 -> 458)
  // - Translation 2:   33.35 -> 35.45s (local 476 -> 538)
  // - Translation 3:   36.00 -> 39.70s (local 555 -> 666)
  const isArabicPhase = frame < 298;

  const activeClause: 1 | 2 | 3 = isArabicPhase
    ? frame < 108
      ? 1
      : frame < 210
        ? 2
        : 3
    : frame < 468
      ? 1
      : frame < 548
        ? 2
        : 3;

  const arabicText =
    activeClause === 1
      ? "لِلنَّاسِ أَجْرٌ وَلَكَ أَجْرَانِ"
      : activeClause === 2
        ? "وَآخِرُ زَادِكَ شَرْبَةٌ مِنْ لَبَنٍ"
        : "وَتَقْتُلُكَ الْفِئَةُ الْبَاغِيَةُ";

  const clauseStart = activeClause === 1 ? 12 : activeClause === 2 ? 110 : 214;
  const arSpring = spring({
    frame: Math.max(0, frame - clauseStart),
    fps,
    config: AP6_MOTION.springCalm,
  });

  const scalesTilt = interpolate(frame, [30, 82], [0, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });

  const ripplePhase = (frame / fps) * 0.65;

  const cardReveal = (idx: 1 | 2 | 3) => {
    const start = isArabicPhase ? (idx === 1 ? 0 : idx === 2 ? 108 : 212) : 0;
    return spring({
      frame: Math.max(0, frame - start),
      fps,
      config: AP6_MOTION.springCalm,
    });
  };

  return (
    <>
    <SceneFrame
      sceneNumber={AP6_SCENES.nubuat.number}
      sceneLabel={AP6_SCENES.nubuat.label}
      sceneStartFrame={AP6_SCENES.nubuat.from}
      sceneDurationInFrames={AP6_SCENES.nubuat.durationInFrames}
      align="space-between"
    >
      {/* Header & Sumber Hadis */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.kicker,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: AP6_COLORS.highlightText,
          }}
        >
          Sabda Nabi{" "}
          <span style={{ fontFamily: AP6_FONTS.arabic, fontSize: "1.3em" }}>ﷺ</span>{" "}
          kepada Ammar bin Yasir
        </span>
        <div style={{ width: 96, height: 3.5, backgroundColor: AP6_COLORS.highlight }} />
      </div>

      {/* Zona Utama: Kutipan Arab besar selama fase Arab, lalu fokus visual saat fase terjemahan */}
      {isArabicPhase ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 34,
            flex: 1,
            paddingTop: 20,
          }}
        >
          {/* Ilustrasi SVG aktif sesuai potongan Arab */}
          <div
            style={{
              height: 270,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: arSpring,
              transform: `scale(${0.92 + arSpring * 0.08})`,
            }}
          >
            {activeClause === 1 && (
              <RewardScales
                size={360}
                tiltDeg={scalesTilt}
                highlightLeft={frame >= 55}
                highlightRight={frame >= 20}
              />
            )}
            {activeClause === 2 && (
              <MilkBowl size={280} ripplePhase={ripplePhase} glowOpacity={0} />
            )}
            {activeClause === 3 && (
              <BannerProp
                color={AP6_COLORS.danger}
                accentColor={AP6_COLORS.highlight}
                tiltDeg={interpolate(frame, [215, 280], [-8, 12], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                wavePhase={frame * 0.16}
                height={250}
              />
            )}
          </div>

          {/* Kartu lafaz Arab RTL satu baris / rapi */}
          <div
            style={{
              width: "100%",
              padding: "42px 34px",
              borderRadius: 24,
              backgroundColor: AP6_COLORS.surface,
              border: `2px solid ${AP6_COLORS.highlight}`,
              textAlign: "center",
              opacity: arSpring,
              transform: `translateY(${(1 - arSpring) * 16}px)`,
            }}
          >
            <div
              dir="rtl"
              style={{
                ...AP6_ARABIC_STYLE,
                fontSize: activeClause === 2 ? 54 : 60,
                fontWeight: 700,
                color: AP6_COLORS.text,
              }}
            >
              {arabicText}
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: AP6_FONTS.sans,
                fontSize: 22,
                fontWeight: 500,
                color: AP6_COLORS.textSecondary,
              }}
            >
              HR. Ahmad (11011) · Al-Bidayah wan-Nihayah · Shahih Muslim (senada)
            </div>
          </div>

          {/* Indikator 3 bait */}
          <div style={{ display: "flex", gap: 14 }}>
            {([1, 2, 3] as const).map((n) => (
              <div
                key={n}
                style={{
                  width: n === activeClause ? 54 : 16,
                  height: 8,
                  borderRadius: 99,
                  backgroundColor:
                    n === activeClause ? AP6_COLORS.accent : AP6_COLORS.borderStrong,
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        /* Fase Terjemahan: 3 kartu ringkas menyala satu per satu sesuai suara */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            flex: 1,
            justifyContent: "center",
          }}
        >
          {[
            {
              idx: 1 as const,
              num: "01",
              title: "Dua Pahala",
              desc: "Orang lain satu pahala, bagimu dua pahala.",
              ar: "لِلنَّاسِ أَجْرٌ وَلَكَ أَجْرَانِ",
              visual: (
                <RewardScales
                  size={150}
                  tiltDeg={-9}
                  highlightLeft
                  highlightRight
                />
              ),
            },
            {
              idx: 2 as const,
              num: "02",
              title: "Seteguk Susu",
              desc: "Bekal terakhirmu di dunia adalah seteguk susu.",
              ar: "وَآخِرُ زَادِكَ شَرْبَةٌ مِنْ لَبَنٍ",
              visual: (
                <MilkBowl
                  size={132}
                  ripplePhase={ripplePhase}
                  glowOpacity={0}
                />
              ),
            },
            {
              idx: 3 as const,
              num: "03",
              title: "Golongan Melampaui Batas",
              desc: "Engkau akan dibunuh kelompok yang melampaui batas.",
              ar: "وَتَقْتُلُكَ الْفِئَةُ الْبَاغِيَةُ",
              visual: (
                <div style={{ transform: "scale(0.62)", width: 120, height: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <BannerProp
                    color={AP6_COLORS.danger}
                    accentColor={AP6_COLORS.highlight}
                    tiltDeg={8}
                    wavePhase={frame * 0.12}
                    height={190}
                  />
                </div>
              ),
            },
          ].map((item) => {
            const isActive = activeClause === item.idx;
            const op = cardReveal(item.idx);
            return (
              <div
                key={item.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "24px 28px",
                  borderRadius: 20,
                  backgroundColor: isActive
                    ? AP6_COLORS.highlightSoft
                    : AP6_COLORS.surface,
                  border: `${isActive ? 2.5 : 1.5}px solid ${
                    isActive ? AP6_COLORS.highlight : AP6_COLORS.border
                  }`,
                  opacity: (isActive ? 1 : 0.56) * op,
                  transform: `translateX(${isActive ? 8 : 0}px)`,
                }}
              >
                <div
                  style={{
                    width: 150,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.visual}
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                    <span
                      style={{
                        fontFamily: AP6_FONTS.sans,
                        fontSize: 22,
                        fontWeight: 700,
                        color: AP6_COLORS.highlightText,
                      }}
                    >
                      {item.num}
                    </span>
                    <span
                      style={{
                        fontFamily: AP6_FONTS.serif,
                        fontSize: 34,
                        fontWeight: 700,
                        color: isActive ? AP6_COLORS.accent : AP6_COLORS.text,
                      }}
                    >
                      {item.title}
                    </span>
                  </div>
                  <div
                    dir="rtl"
                    style={{
                      ...AP6_ARABIC_STYLE,
                      fontSize: 32,
                      fontWeight: 700,
                      lineHeight: 1.55,
                      color: AP6_COLORS.text,
                      textAlign: "right",
                    }}
                  >
                    {item.ar}
                  </div>
                  <span
                    style={{
                      fontFamily: AP6_FONTS.sans,
                      fontSize: 24,
                      color: AP6_COLORS.textSecondary,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.desc}
                  </span>
                </div>
              </div>
            );
          })}

          <div
            style={{
              textAlign: "center",
              fontFamily: AP6_FONTS.sans,
              fontSize: 22,
              fontWeight: 500,
              color: AP6_COLORS.textSecondary,
              marginTop: 6,
            }}
          >
            Sumber: Musnad Ahmad (11011) · Al-Bidayah wan-Nihayah
          </div>
        </div>
      )}
    </SceneFrame>
    <Worker pose="listen" top={1245} height={296} left={402}/>
    </>
  );
};


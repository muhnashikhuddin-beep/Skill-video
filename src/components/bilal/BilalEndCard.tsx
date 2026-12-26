import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import {
  BILAL_END_CARD_START_SEC,
  REFERENCE_KITABS,
} from "../../data/bilal-timeline";
import { WarmCreamPaperBackground } from "./WarmCreamPaperBackground";

/**
 * Layar penutup minimalis (end-card) di atas latar kertas krem hangat
 * yang memuat daftar lengkap 5 kitab sumber rujukan.
 */
export const BilalEndCard: React.FC<{
  currentTimeSec: number;
  sansFont: string;
}> = ({ currentTimeSec, sansFont }) => {
  if (currentTimeSec < BILAL_END_CARD_START_SEC - 0.5) return null;

  const fadeIn = interpolate(
    currentTimeSec,
    [BILAL_END_CARD_START_SEC - 0.2, BILAL_END_CARD_START_SEC + 0.45],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <AbsoluteFill style={{ opacity: fadeIn, zIndex: 40 }}>
      <WarmCreamPaperBackground />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 220,
          bottom: 220,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          fontFamily: sansFont,
        }}
      >
        {/* Judul kecil */}
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#7B6852",
            marginBottom: 18,
          }}
        >
          KITAB SUMBER RUJUKAN
        </div>

        {/* Garis aksen tipis */}
        <div
          style={{
            width: 72,
            height: 2,
            backgroundColor: "#8D7252",
            marginBottom: 42,
            opacity: 0.75,
          }}
        />

        {/* Daftar 5 kitab rujukan */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          {REFERENCE_KITABS.map((kitab, idx) => {
            const itemStart = BILAL_END_CARD_START_SEC + 0.1 + idx * 0.1;
            const p = interpolate(
              currentTimeSec,
              [itemStart, itemStart + 0.35],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );
            return (
              <div
                key={kitab.title}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 18,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [10, 0])}px)`,
                }}
              >
                <span
                  style={{
                    color: "#8D7252",
                    fontSize: 28,
                    lineHeight: 1.4,
                    fontWeight: 700,
                  }}
                >
                  •
                </span>
                <div
                  style={{
                    fontSize: 28,
                    lineHeight: 1.45,
                    color: "#2C221A",
                  }}
                >
                  <strong style={{ fontWeight: 700 }}>{kitab.title}</strong>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 400,
                      color: "#635342",
                      marginTop: 2,
                    }}
                  >
                    {kitab.author}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

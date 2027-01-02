import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  NIB1_COLORS,
  NIB1_END_CARD_START_SEC,
  NIB1_FONTS,
  NIB1_KUNANG_KITAB_START_SEC,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "./theme";
import { NIB1_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif PER KATA bersih tanpa kotak/latar belakang putih dan tanpa garis bawah.
 * - Pada semua adegan gelap (01, 02, 04, 06, 07a, 10):
 *   teks non-aktif putih terang semi-transparan rgba(255,255,255,0.85), kata aktif #FFD166,
 *   textShadow "0 2px 12px rgba(0, 0, 0, 0.92)".
 * - Pada adegan kertas editorial krem (03, 05, 07b, 08, 09):
 *   teks arang gelap kontras tinggi + kata aktif terakota (#B85D43).
 */
export const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (currentSec >= NIB1_END_CARD_START_SEC) {
    return null;
  }

  const activeSegment = NIB1_TRANSCRIPT.find(
    (seg) => currentSec >= seg.startSec && currentSec <= seg.endSec + 0.22
  );

  if (!activeSegment || activeSegment.hideBar || activeSegment.words.length === 0) {
    return null;
  }

  const visibleWords = activeSegment.words.filter(
    (token) => currentSec >= token.startSec
  );

  if (visibleWords.length === 0) {
    return null;
  }

  const fadeOut = interpolate(
    currentSec,
    [activeSegment.endSec + 0.04, activeSegment.endSec + 0.22],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isLightPaper =
    (currentSec >= NIB1_SCENES.quran.startSec && currentSec < NIB1_SCENES.ulama.startSec) ||
    (currentSec >= NIB1_SCENES.duaTeori.startSec && currentSec < NIB1_SCENES.materialis.startSec) ||
    (currentSec >= NIB1_KUNANG_KITAB_START_SEC && currentSec < NIB1_SCENES.cliffhanger.startSec);

  return (
    <div
      style={{
        position: "absolute",
        left: NIB1_SAFE_ZONE.left,
        right: NIB1_SAFE_ZONE.right + 230,
        bottom: NIB1_SAFE_ZONE.bottom + 14,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: NIB1_FONTS.sans,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
          color: isLightPaper ? NIB1_COLORS.text : "rgba(255, 255, 255, 0.85)",
          textShadow: isLightPaper
            ? "none"
            : "0 2px 12px rgba(0, 0, 0, 0.92)",
        }}
      >
        {visibleWords.map((token, idx) => {
          const isActive =
            currentSec >= token.startSec && currentSec < token.endSec;

          const color = isLightPaper
            ? isActive || token.highlight
              ? NIB1_COLORS.accent
              : NIB1_COLORS.text
            : isActive
              ? "#FFD166"
              : "rgba(255, 255, 255, 0.85)";

          return (
            <React.Fragment key={`${activeSegment.id}-${idx}`}>
              <span
                style={{
                  color,
                  fontWeight: isActive ? 800 : 700,
                  textDecoration: "none",
                }}
              >
                {token.word}
              </span>
              {idx < visibleWords.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </p>
    </div>
  );
};

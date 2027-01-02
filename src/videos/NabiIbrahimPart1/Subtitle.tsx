import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  NIB1_COLORS,
  NIB1_END_CARD_START_SEC,
  NIB1_FONTS,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "./theme";
import { NIB1_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif PER KATA bersih tanpa kotak/latar belakang putih dan tanpa garis bawah.
 * - Pada adegan gelap/api/malam: teks krem hangat + kata aktif kuning emas (#FFE963) dengan bayangan gelap.
 * - Pada adegan kertas editorial terang (Quran, Dua Teori, Kitab, Tasyjir): teks arang gelap + kata aktif terakota (#B85D43).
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
    (frame >= NIB1_SCENES.quran.from && frame < NIB1_SCENES.ulama.from) ||
    (frame >= NIB1_SCENES.duaTeori.from && frame < NIB1_SCENES.materialis.from) ||
    (frame >= NIB1_SCENES.kunang.from && frame < NIB1_SCENES.cliffhanger.from);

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
          color: isLightPaper ? NIB1_COLORS.text : "#F4C477",
          textShadow: isLightPaper
            ? "none"
            : "0 2px 10px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.92)",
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
              ? "#FFE963"
              : token.highlight
                ? "#FBE39E"
                : "#F4C477";

          return (
            <React.Fragment key={`${activeSegment.id}-${idx}`}>
              <span
                style={{
                  color,
                  fontWeight: isActive || token.highlight ? 800 : 700,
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

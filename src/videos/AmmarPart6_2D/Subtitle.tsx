import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP6_COLORS,
  AP6_END_CARD_START_SEC,
  AP6_FONTS,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "./theme";
import { AP6_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif PER KATA bersih tanpa kotak/latar belakang putih
 * (mengikuti standar skill remotion-sejarah-2d3d / Part 7).
 * - Pada adegan gelap/malam/badar/pasir hangat: teks #FFF9EC + kata aktif #F7D36C
 *   dengan bayangan gelap tegas agar mudah terbaca di HP.
 * - Pada adegan kertas terang (Scene 03 Nubuat): teks #1E1D1B + kata aktif #2C5E4F.
 * Memberi jarak kanan aman agar tidak bertabrakan dengan watermark [MN] @nashih.muh.
 */
export const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (currentSec >= AP6_END_CARD_START_SEC) {
    return null;
  }

  const activeSegment = AP6_TRANSCRIPT.find(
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
    frame >= AP6_SCENES.nubuat.from && frame < AP6_SCENES.badar.from;

  return (
    <div
      style={{
        position: "absolute",
        left: AP6_SAFE_ZONE.left,
        right: AP6_SAFE_ZONE.right + 230,
        bottom: AP6_SAFE_ZONE.bottom + 14,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: AP6_FONTS.sans,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
          color: isLightPaper ? AP6_COLORS.text : "#FFF9EC",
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
              ? AP6_COLORS.accent
              : AP6_COLORS.text
            : isActive
              ? "#F7D36C"
              : token.highlight
                ? "#FBE39E"
                : "#FFF9EC";

          return (
            <React.Fragment key={`${activeSegment.id}-${idx}`}>
              <span
                style={{
                  color,
                  fontWeight: isActive || token.highlight ? 800 : 700,
                  textDecoration: isActive ? "underline" : "none",
                  textDecorationColor: isLightPaper
                    ? AP6_COLORS.highlight
                    : "#F7D36C",
                  textDecorationThickness: isActive ? 4 : 0,
                  textUnderlineOffset: 8,
                  fontFamily:
                    token.word === "ﷺ" ? AP6_FONTS.arabic : AP6_FONTS.sans,
                  fontSize: token.word === "ﷺ" ? "1.28em" : undefined,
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

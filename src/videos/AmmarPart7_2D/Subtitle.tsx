import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP7_COLORS,
  AP7_END_CARD_START_SEC,
  AP7_FONTS,
  AP7_SAFE_ZONE,
  AP7_SCENES,
} from "./theme";
import { AP7_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif PER KATA bersih tanpa kotak/latar belakang putih.
 * - Pada adegan gelap/senja (01, 02, 03, 06, 07): teks krem terang + kata aktif kuning emas (#F7D36C)
 *   dengan bayangan gelap halus agar tajam terbaca di HP.
 * - Pada adegan kertas terang (04, 05): teks gelap arang + kata aktif hijau sage.
 * Memberi ruang kanan aman untuk watermark [MN] @nashih.muh.
 */
export const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (currentSec >= AP7_END_CARD_START_SEC) {
    return null;
  }

  const activeSegment = AP7_TRANSCRIPT.find(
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
    frame >= AP7_SCENES.hadisSusu.from && frame < AP7_SCENES.syahid.from;

  return (
    <div
      style={{
        position: "absolute",
        left: AP7_SAFE_ZONE.left,
        right: AP7_SAFE_ZONE.right + 230,
        bottom: AP7_SAFE_ZONE.bottom + 14,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: AP7_FONTS.sans,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
          color: isLightPaper ? AP7_COLORS.text : "#FFF9EC",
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
              ? AP7_COLORS.accent
              : AP7_COLORS.text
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
                    ? AP7_COLORS.highlight
                    : "#F7D36C",
                  textDecorationThickness: isActive ? 4 : 0,
                  textUnderlineOffset: 8,
                  fontFamily:
                    token.word === "ﷺ" ? AP7_FONTS.arabic : AP7_FONTS.sans,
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

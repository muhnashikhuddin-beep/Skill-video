import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP6_COLORS,
  AP6_END_CARD_START_SEC,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_SAFE_ZONE,
} from "./theme";
import { AP6_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif per kata sesuai 2d-edukasi.md.
 * Disembunyikan saat kutipan Arab tampil atau EndCard aktif agar tidak duplikasi teks.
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

  const fadeIn = interpolate(
    currentSec,
    [activeSegment.startSec, activeSegment.startSec + 0.14],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const fadeOut = interpolate(
    currentSec,
    [activeSegment.endSec + 0.04, activeSegment.endSec + 0.22],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: AP6_SAFE_ZONE.left,
        right: AP6_SAFE_ZONE.right + 78,
        bottom: AP6_SAFE_ZONE.bottom + 8,
        opacity: Math.min(fadeIn, fadeOut),
        zIndex: 18,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          borderTop: `2.5px solid ${AP6_COLORS.highlight}`,
          paddingTop: 14,
          paddingRight: 10,
          backgroundColor: "rgba(247, 244, 238, 0.9)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.subtitle,
            fontWeight: 500,
            lineHeight: 1.38,
            color: AP6_COLORS.text,
            letterSpacing: "-0.01em",
          }}
        >
          {activeSegment.words.map((token, idx) => {
            const isVisible = currentSec >= token.startSec;
            const isActive =
              currentSec >= token.startSec && currentSec < token.endSec;

            const color = !isVisible
              ? "rgba(30, 29, 27, 0.2)"
              : isActive || token.highlight
                ? AP6_COLORS.accent
                : AP6_COLORS.text;

            return (
              <React.Fragment key={`${activeSegment.id}-${idx}`}>
                <span
                  style={{
                    color,
                    fontWeight:
                      isActive || (isVisible && token.highlight) ? 700 : 500,
                    textDecoration: isActive ? "underline" : "none",
                    textDecorationColor: AP6_COLORS.highlight,
                    textDecorationThickness: isActive ? 3 : 0,
                    textUnderlineOffset: 7,
                    fontFamily: token.word === "ﷺ" ? AP6_FONTS.arabic : AP6_FONTS.sans,
                    fontSize: token.word === "ﷺ" ? "1.32em" : undefined,
                  }}
                >
                  {token.word}
                </span>
                {idx < activeSegment.words.length - 1 ? " " : ""}
              </React.Fragment>
            );
          })}
        </p>
      </div>
    </div>
  );
};

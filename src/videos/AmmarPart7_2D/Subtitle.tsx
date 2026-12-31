import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AP7_COLORS,
  AP7_END_CARD_START_SEC,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_SAFE_ZONE,
} from "./theme";
import { AP7_TRANSCRIPT } from "./transcript";

/**
 * Subtitle progresif PER KATA solid (tanpa kata transparan/bayangan mendatang).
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

  return (
    <div
      style={{
        position: "absolute",
        left: AP7_SAFE_ZONE.left,
        right: AP7_SAFE_ZONE.right + 225,
        bottom: AP7_SAFE_ZONE.bottom + 8,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          borderTop: `2.5px solid ${AP7_COLORS.highlight}`,
          padding: "12px 16px",
          backgroundColor: "rgba(253, 252, 249, 0.94)",
          borderRadius: "0 0 12px 12px",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP7_FONTS.sans,
            fontSize: AP7_FONT_SIZES.subtitle,
            fontWeight: 600,
            lineHeight: 1.36,
            color: AP7_COLORS.text,
            letterSpacing: "-0.01em",
          }}
        >
          {visibleWords.map((token, idx) => {
            const isActive =
              currentSec >= token.startSec && currentSec < token.endSec;

            const color =
              isActive || token.highlight ? AP7_COLORS.accent : AP7_COLORS.text;

            return (
              <React.Fragment key={`${activeSegment.id}-${idx}`}>
                <span
                  style={{
                    color,
                    fontWeight: isActive || token.highlight ? 800 : 600,
                    textDecoration: isActive ? "underline" : "none",
                    textDecorationColor: AP7_COLORS.highlight,
                    textDecorationThickness: isActive ? 3 : 0,
                    textUnderlineOffset: 7,
                    fontFamily:
                      token.word === "ﷺ" ? AP7_FONTS.arabic : AP7_FONTS.sans,
                    fontSize: token.word === "ﷺ" ? "1.32em" : undefined,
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
    </div>
  );
};

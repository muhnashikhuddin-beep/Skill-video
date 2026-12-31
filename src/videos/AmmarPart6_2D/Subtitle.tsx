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
 * Subtitle progresif PER KATA tanpa teks transparan/bayangan kata mendatang.
 * Hanya kata yang sudah & sedang diucapkan yang ditampilkan (opacity solid 100%).
 * Diberi jarak kanan yang aman agar tidak bertabrakan dengan watermark [MN] @nashih.muh.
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

  return (
    <div
      style={{
        position: "absolute",
        left: AP6_SAFE_ZONE.left,
        right: AP6_SAFE_ZONE.right + 225, // ruang aman untuk [MN] @nashih.muh
        bottom: AP6_SAFE_ZONE.bottom + 8,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          borderTop: `2.5px solid ${AP6_COLORS.highlight}`,
          padding: "12px 16px",
          backgroundColor: "rgba(253, 252, 249, 0.94)",
          borderRadius: "0 0 12px 12px",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.subtitle,
            fontWeight: 600,
            lineHeight: 1.36,
            color: AP6_COLORS.text,
            letterSpacing: "-0.01em",
          }}
        >
          {visibleWords.map((token, idx) => {
            const isActive =
              currentSec >= token.startSec && currentSec < token.endSec;

            const color =
              isActive || token.highlight ? AP6_COLORS.accent : AP6_COLORS.text;

            return (
              <React.Fragment key={`${activeSegment.id}-${idx}`}>
                <span
                  style={{
                    color,
                    fontWeight: isActive || token.highlight ? 800 : 600,
                    textDecoration: isActive ? "underline" : "none",
                    textDecorationColor: AP6_COLORS.highlight,
                    textDecorationThickness: isActive ? 3 : 0,
                    textUnderlineOffset: 7,
                    fontFamily:
                      token.word === "ﷺ" ? AP6_FONTS.arabic : AP6_FONTS.sans,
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

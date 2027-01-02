import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  NIB2_COLORS,
  NIB2_END_CARD_START_SEC,
  NIB2_FONTS,
  NIB2_SAFE_ZONE,
  NIB2_SCENES,
} from "./theme";
import { NIB2_TRANSCRIPT } from "./transcript";

const ALL_SCENES = Object.values(NIB2_SCENES);

/**
 * Subtitle progresif per kata tanpa kotak putih & tanpa garis bawah:
 * - Adegan gelap (01, 02, 05, 06, 10): rgba(255,255,255,0.85), aktif #FFD166, shadow gelap.
 * - Adegan kertas krem (03, 04, 07, 08, 09): arang gelap #1E1E1E, aktif terakota #B85D43.
 */
export const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (currentSec >= NIB2_END_CARD_START_SEC) return null;

  const activeSegment = NIB2_TRANSCRIPT.find(
    (seg) => currentSec >= seg.startSec && currentSec <= seg.endSec + 0.22
  );
  if (!activeSegment || activeSegment.hideBar || activeSegment.words.length === 0) {
    return null;
  }

  const visibleWords = activeSegment.words.filter((t) => currentSec >= t.startSec);
  if (visibleWords.length === 0) return null;

  const fadeOut = interpolate(
    currentSec,
    [activeSegment.endSec + 0.04, activeSegment.endSec + 0.22],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const activeScene = ALL_SCENES.find(
    (s) => currentSec >= s.startSec && currentSec < s.endSec
  );
  const isLightPaper = activeScene ? activeScene.isLight : false;

  return (
    <div
      style={{
        position: "absolute",
        left: NIB2_SAFE_ZONE.left,
        right: NIB2_SAFE_ZONE.right + 230,
        bottom: NIB2_SAFE_ZONE.bottom + 14,
        opacity: fadeOut,
        zIndex: 24,
        pointerEvents: "none",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: NIB2_FONTS.sans,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
          color: isLightPaper ? NIB2_COLORS.text : "rgba(255, 255, 255, 0.85)",
          textShadow: isLightPaper ? "none" : "0 2px 12px rgba(0, 0, 0, 0.92)",
        }}
      >
        {visibleWords.map((token, idx) => {
          const isActive = currentSec >= token.startSec && currentSec < token.endSec;
          const color = isLightPaper
            ? isActive || token.highlight
              ? NIB2_COLORS.accent
              : NIB2_COLORS.text
            : isActive
              ? NIB2_COLORS.yellowActive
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

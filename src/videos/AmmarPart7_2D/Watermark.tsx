import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { AP7_COLORS, AP7_FONTS, AP7_SAFE_ZONE, AP7_SCENES } from "./theme";

/**
 * Watermark monogram MN + tulisan @nashih.muh tepat di sampingnya.
 * Otomatis beralih ke tinta terang pada adegan berlatar senja gelap (01, 02, 03, 06, 07).
 */
export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const isLightScene =
    frame < AP7_SCENES.hadisSusu.from ||
    (frame >= AP7_SCENES.syahid.from && frame < AP7_SCENES.endCard.from);

  return (
    <div
      style={{
        position: "absolute",
        right: AP7_SAFE_ZONE.right,
        bottom: AP7_SAFE_ZONE.bottom + 14,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: isLightScene ? 0.85 : 0.72,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(
          isLightScene ? "images/watermark-mn-light.png" : "images/watermark-mn-dark.png"
        )}
        alt="MN"
        style={{
          width: 44,
          height: "auto",
          display: "block",
        }}
      />
      <span
        style={{
          fontFamily: AP7_FONTS.sans,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.01em",
          color: isLightScene ? AP7_COLORS.cream : AP7_COLORS.text,
          textShadow: isLightScene
            ? "0 1px 6px rgba(0, 0, 0, 0.55)"
            : "0 1px 6px rgba(247, 244, 238, 0.85)",
          whiteSpace: "nowrap",
        }}
      >
        @nashih.muh
      </span>
    </div>
  );
};

import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { AP6_COLORS, AP6_FONTS, AP6_SAFE_ZONE, AP6_SCENES } from "./theme";

/**
 * Watermark monogram MN + tulisan @nashih.muh tepat di sampingnya.
 * Otomatis beralih ke tinta terang di atas latar gelap/pasir (adegan non-kertas).
 */
export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const isLightPaper =
    (frame >= AP6_SCENES.nubuat.from && frame < AP6_SCENES.badar.from) ||
    frame >= AP6_SCENES.endCard.from;

  return (
    <div
      style={{
        position: "absolute",
        right: AP6_SAFE_ZONE.right,
        bottom: AP6_SAFE_ZONE.bottom + 14,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: isLightPaper ? 0.72 : 0.86,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(
          isLightPaper ? "images/watermark-mn-dark.png" : "images/watermark-mn-light.png"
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
          fontFamily: AP6_FONTS.sans,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.01em",
          color: isLightPaper ? AP6_COLORS.text : "#FFF9EC",
          textShadow: isLightPaper
            ? "0 1px 6px rgba(247, 244, 238, 0.85)"
            : "0 1px 6px rgba(0, 0, 0, 0.65)",
          whiteSpace: "nowrap",
        }}
      >
        @nashih.muh
      </span>
    </div>
  );
};

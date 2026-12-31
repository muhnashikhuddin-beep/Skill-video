import React from "react";
import { Img, staticFile } from "remotion";
import { AP6_COLORS, AP6_FONTS, AP6_SAFE_ZONE } from "./theme";

/**
 * Watermark monogram MN + tulisan @nashih.muh tepat di sampingnya,
 * berada di pojok kanan bawah di atas safe zone bawah.
 */
export const Watermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        right: AP6_SAFE_ZONE.right,
        bottom: AP6_SAFE_ZONE.bottom + 14,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: 0.72,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile("images/watermark-mn-dark.png")}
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
          color: AP6_COLORS.text,
          textShadow: "0 1px 6px rgba(247, 244, 238, 0.85)",
          whiteSpace: "nowrap",
        }}
      >
        @nashih.muh
      </span>
    </div>
  );
};

import React from "react";
import { AbsoluteFill } from "remotion";
import { NIB1_COLORS } from "./theme";

/** Latar kertas editorial krem bersih untuk adegan ayat, kitab, tasyjir, dan EndCard. */
export const EditorialBackground: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: NIB1_COLORS.paperBg,
        backgroundImage:
          "radial-gradient(circle at 18% 12%, rgba(212,180,117,0.14) 0%, transparent 45%), radial-gradient(circle at 84% 86%, rgba(184,93,67,0.08) 0%, transparent 50%)",
      }}
    />
  );
};

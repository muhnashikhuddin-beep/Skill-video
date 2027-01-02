import React from "react";
import { useCurrentFrame } from "remotion";
import { WatermarkOverlay } from "../../components/WatermarkOverlay";
import { NIB1_SCENES } from "./theme";

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const isLight =
    (frame >= NIB1_SCENES.quran.from && frame < NIB1_SCENES.ulama.from) ||
    (frame >= NIB1_SCENES.duaTeori.from && frame < NIB1_SCENES.materialis.from) ||
    (frame >= NIB1_SCENES.kunang.from && frame < NIB1_SCENES.cliffhanger.from) ||
    frame >= NIB1_SCENES.endCard.from;

  return (
    <WatermarkOverlay
      tone={isLight ? "light-bg" : "dark-bg"}
      opacity={isLight ? 0.36 : 0.72}
    />
  );
};

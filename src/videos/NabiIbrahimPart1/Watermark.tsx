import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { WatermarkOverlay } from "../../components/WatermarkOverlay";
import { NIB1_KUNANG_KITAB_START_SEC, NIB1_SCENES } from "./theme";

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const isLight =
    (currentSec >= NIB1_SCENES.quran.startSec && currentSec < NIB1_SCENES.ulama.startSec) ||
    (currentSec >= NIB1_SCENES.duaTeori.startSec && currentSec < NIB1_SCENES.materialis.startSec) ||
    (currentSec >= NIB1_KUNANG_KITAB_START_SEC && currentSec < NIB1_SCENES.cliffhanger.startSec) ||
    currentSec >= NIB1_SCENES.endCard.startSec;

  return (
    <WatermarkOverlay
      tone={isLight ? "light-bg" : "dark-bg"}
      opacity={isLight ? 0.36 : 0.72}
    />
  );
};

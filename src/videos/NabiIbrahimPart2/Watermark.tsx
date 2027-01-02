import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { WatermarkOverlay } from "../../components/WatermarkOverlay";
import { NIB2_SCENES } from "./theme";

const ALL_SCENES = Object.values(NIB2_SCENES);

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeScene = ALL_SCENES.find(
    (s) => currentSec >= s.startSec && currentSec < s.endSec
  );
  const isLight = activeScene ? activeScene.isLight : true;

  return (
    <WatermarkOverlay
      tone={isLight ? "light-bg" : "dark-bg"}
      opacity={isLight ? 0.36 : 0.72}
    />
  );
};

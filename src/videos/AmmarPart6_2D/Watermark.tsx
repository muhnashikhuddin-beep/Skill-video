import React from "react";
import { useCurrentFrame } from "remotion";
import { AmmarWatermark } from "../../components/AmmarWatermark";
import { AP6_SCENES } from "./theme";

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const lightBackground =
    (frame >= AP6_SCENES.nubuat.from && frame < AP6_SCENES.badar.from) ||
    frame >= AP6_SCENES.endCard.from;
  return <AmmarWatermark lightBackground={lightBackground} />;
};

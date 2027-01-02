import React from "react";
import { useCurrentFrame } from "remotion";
import { AmmarWatermark } from "../../components/AmmarWatermark";
import { AP7_SCENES } from "./theme";

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const lightBackground =
    (frame >= AP7_SCENES.hadisSusu.from && frame < AP7_SCENES.syahid.from) ||
    frame >= AP7_SCENES.endCard.from;
  return <AmmarWatermark lightBackground={lightBackground} />;
};

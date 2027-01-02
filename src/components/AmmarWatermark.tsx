import React from "react";
import { Img, staticFile } from "remotion";

export const AmmarWatermark: React.FC<{ lightBackground?: boolean }> = ({
  lightBackground = false,
}) => (
  <Img
    src={staticFile(lightBackground
      ? "images/watermark-mn-dark.png"
      : "images/watermark-mn-light.png")}
    alt=""
    style={{
      position: "absolute",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      width: "calc(100% / 3)",
      height: "auto",
      opacity: 0.10,
      pointerEvents: "none",
      zIndex: 30,
    }}
  />
);

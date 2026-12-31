import React from "react";
import { WatermarkOverlay } from "../../components/WatermarkOverlay";
import { AP6_SAFE_ZONE } from "./theme";

/**
 * Watermark monogram MN asli pojok kanan bawah di atas safe zone bawah
 * dengan opacity 0.35 sesuai 2d-edukasi.md.
 */
export const Watermark: React.FC = () => {
  return (
    <WatermarkOverlay
      tone="light-bg"
      width={60}
      opacity={0.35}
      right={AP6_SAFE_ZONE.right}
      bottom={AP6_SAFE_ZONE.bottom + 10}
    />
  );
};

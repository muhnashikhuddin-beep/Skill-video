import React from "react";
import { Img, staticFile } from "remotion";

export type CanonicalCharacterId =
  | "ammar"
  | "bilal"
  | "abu-jahal"
  | "umayyah-bin-khalaf";

const CHARACTER_FILES: Record<CanonicalCharacterId, string> = {
  ammar: "images/ammar/characters/ammar.svg",
  bilal: "images/ammar/characters/bilal.svg",
  "abu-jahal": "images/ammar/characters/abu-jahal.svg",
  "umayyah-bin-khalaf": "images/ammar/characters/umayyah-bin-khalaf.svg",
};

export interface CanonicalCharacterProps {
  id: CanonicalCharacterId;
  /** Tinggi render piksel (rasio tetap 520:1000 agar proporsi tidak pernah berubah) */
  height: number;
  /** 1 = arah asli SVG, -1 = cermin horizontal */
  flipX?: 1 | -1;
  /** Sudut miring / condong ringan (derajat) */
  tiltDeg?: number;
  /** Pergeseran vertikal ringan (mis. langkah lari / napas) */
  bobY?: number;
  /** Squash & stretch halus */
  scaleY?: number;
  /** Transparansi (mis. tokoh memudar/gugur) */
  opacity?: number;
  /** Filter CSS lembut (mis. grayscale saat tokoh tumbang) */
  filter?: string;
  /** Bayangan sentuh di kaki */
  showShadow?: boolean;
}

/**
 * Menampilkan gambar karakter SVG kanonis (tidak berubah di seluruh episode):
 * - public/images/ammar/characters/ammar.svg (dari unggahan pengguna)
 * - public/images/ammar/characters/bilal.svg (dari unggahan pengguna)
 * - public/images/ammar/characters/abu-jahal.svg
 * - public/images/ammar/characters/umayyah-bin-khalaf.svg
 */
const CHARACTER_METRICS: Record<
  CanonicalCharacterId,
  { scale: number; shiftYPct: number }
> = {
  ammar: { scale: 1.14, shiftYPct: 12.2 },
  bilal: { scale: 1.0, shiftYPct: 0 },
  "abu-jahal": { scale: 1.0, shiftYPct: 0 },
  "umayyah-bin-khalaf": { scale: 1.0, shiftYPct: 0 },
};

export const CanonicalCharacter: React.FC<CanonicalCharacterProps> = ({
  id,
  height,
  flipX = 1,
  tiltDeg = 0,
  bobY = 0,
  scaleY = 1,
  opacity = 1,
  filter,
  showShadow = true,
}) => {
  const width = Math.round(height * 0.52);
  const scaleX = 1 / Math.sqrt(Math.max(0.85, Math.min(1.15, scaleY)));
  const metrics = CHARACTER_METRICS[id];
  const innerOffsetY = (height * metrics.shiftYPct) / 100;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        opacity,
        filter,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      {showShadow && (
        <div
          style={{
            position: "absolute",
            bottom: Math.round(height * 0.025),
            left: "50%",
            width: Math.round(width * 0.68),
            height: Math.max(10, Math.round(height * 0.028)),
            borderRadius: "50%",
            backgroundColor: "rgba(30, 29, 27, 0.22)",
            transform: `translateX(-50%) scaleX(${Math.max(0.8, 1 - Math.abs(bobY) * 0.01)})`,
          }}
        />
      )}

      <Img
        src={staticFile(CHARACTER_FILES[id])}
        alt={id}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          transformOrigin: "50% 96%",
          transform: `translateY(${bobY + innerOffsetY}px) rotate(${tiltDeg}deg) scale(${flipX * scaleX * metrics.scale}, ${scaleY * metrics.scale})`,
          willChange: "transform",
        }}
      />
    </div>
  );
};

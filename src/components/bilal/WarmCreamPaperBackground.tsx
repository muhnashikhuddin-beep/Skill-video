import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * Latar belakang kertas krem hangat lembut sedikit kusut (crumpled warm cream paper)
 * untuk Chapter 2 dan End-Card. Dibuat dengan gradasi berlapis + SVG grain/creases
 * deterministik agar sangat tajam pada 1080×1920 tanpa dependensi gambar eksternal.
 */
export const WarmCreamPaperBackground: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F3ECDD",
        backgroundImage: [
          "radial-gradient(ellipse at 18% 12%, rgba(255, 252, 245, 0.92) 0%, rgba(243, 236, 221, 0) 56%)",
          "radial-gradient(ellipse at 86% 24%, rgba(226, 214, 192, 0.45) 0%, rgba(243, 236, 221, 0) 48%)",
          "radial-gradient(ellipse at 12% 76%, rgba(219, 206, 182, 0.42) 0%, rgba(243, 236, 221, 0) 52%)",
          "radial-gradient(ellipse at 82% 88%, rgba(255, 251, 242, 0.72) 0%, rgba(243, 236, 221, 0) 50%)",
          "linear-gradient(155deg, rgba(250, 245, 234, 0.65) 0%, rgba(235, 225, 206, 0.45) 48%, rgba(246, 240, 228, 0.7) 100%)",
        ].join(", "),
        overflow: "hidden",
      }}
    >
      {/* Lipatan kusut sangat halus (diagonal soft paper creases) */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.42,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <defs>
          <filter id="paper-crumple" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.0045 0.0038"
              numOctaves={4}
              seed={19}
              result="noise"
            />
            <feDiffuseLighting
              in="noise"
              lightingColor="#FAF3E5"
              surfaceScale={2.6}
              result="light"
            >
              <feDistantLight azimuth={132} elevation={58} />
            </feDiffuseLighting>
          </filter>
          <filter id="paper-fiber" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves={3}
              seed={7}
              result="grain"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.62  0 0 0 0 0.56  0 0 0 0 0.46  0 0 0 0.09 0"
            />
          </filter>
        </defs>
        <rect width="1080" height="1920" filter="url(#paper-crumple)" />
        <rect width="1080" height="1920" filter="url(#paper-fiber)" />
      </svg>

      {/* Vinyet tepi hangat tipis */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(243,236,221,0) 56%, rgba(168,146,114,0.18) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

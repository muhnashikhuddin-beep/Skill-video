import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader } from "../Background";
import { FireVideoBg } from "../components/FireVideoBg";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SCENES } from "../theme";

/**
 * Scene 10 — Kesimpulan Akhir di atas video api hangat -> dingin (164.20 -> 173.51s, 279f).
 */
export const Scene10Penutup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.penutup.startSec + frame / fps;

  const sLine1 = spring({ frame: Math.max(0, frame - 6), fps, config: NIB2_MOTION.springCalm });
  const sLine2 = spring({ frame: Math.max(0, Math.round((absSec - 170.8) * fps)), fps, config: NIB2_MOTION.springSnappy });

  return (
    <AbsoluteFill>
      <FireVideoBg mode="warm-to-cool" dimOverlayOpacity={0.28} bottomVignetteOpacity={0.86} />
      <SceneHeader
        sceneNumber={NIB2_SCENES.penutup.number}
        sceneLabel={NIB2_SCENES.penutup.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 280,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 24,
          opacity: sLine1,
          transform: `translateY(${(1 - sLine1) * 18}px)`,
        }}
      >
        <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 23, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: NIB2_COLORS.coolCyan }}>
          Satu Hal yang Tak Berubah
        </div>
        <div
          style={{
            fontFamily: NIB2_FONTS.serif,
            fontSize: 48,
            fontWeight: 700,
            color: "#FFF8EB",
            lineHeight: 1.28,
            textShadow: "0 4px 20px rgba(0,0,0,0.85)",
          }}
        >
          Bukan api yang berkuasa membakar,
        </div>

        {absSec >= 170.8 && (
          <div
            style={{
              padding: "20px 32px",
              borderRadius: 20,
              backgroundColor: "rgba(6, 13, 24, 0.72)",
              border: `2px solid ${NIB2_COLORS.yellowActive}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              fontFamily: NIB2_FONTS.serif,
              fontSize: 46,
              fontWeight: 700,
              color: NIB2_COLORS.yellowActive,
              lineHeight: 1.28,
              opacity: sLine2,
              transform: `scale(${0.92 + 0.08 * sLine2})`,
            }}
          >
            Melainkan Allah yang memerintahkannya.
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_ARABIC_STYLE, NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SAFE_ZONE, NIB2_SCENES } from "../theme";

export const Scene08KaidahKalam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.kaidahKalam.startSec + frame / fps;

  const sCard1 = spring({ frame: Math.max(0, frame - 6), fps, config: NIB2_MOTION.springCalm });
  const sCard2 = spring({
    frame: Math.max(0, Math.round((absSec - 126.9) * fps)),
    fps,
    config: NIB2_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader
        sceneNumber={NIB2_SCENES.kaidahKalam.number}
        sceneLabel={NIB2_SCENES.kaidahKalam.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 38,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        {/* Kaidah 1 */}
        <div
          style={{
            padding: "36px 34px",
            borderRadius: 24,
            backgroundColor: NIB2_COLORS.surface,
            border: `2.5px solid ${NIB2_COLORS.gold}`,
            boxShadow: "0 16px 36px rgba(30,30,30,0.08)",
            textAlign: "center",
            opacity: sCard1,
            transform: `translateY(${(1 - sCard1) * 16}px)`,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 800, color: NIB2_COLORS.accent, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Kaidah 1 &bull; Sifat Api
          </div>
          <div
            style={{
              ...NIB2_ARABIC_STYLE,
              marginTop: 14,
              fontSize: 64,
              fontWeight: 700,
              color: NIB2_COLORS.text,
            }}
          >
            لَا تُحْرِقُ بِطَبْعِهَا
          </div>
          <div style={{ marginTop: 14, fontFamily: NIB2_FONTS.serif, fontSize: 28, fontStyle: "italic", color: NIB2_COLORS.muted, lineHeight: 1.45 }}>
            &ldquo;Api tidak membakar dengan tabiat atau kemauannya sendiri.&rdquo;
          </div>
        </div>

        {/* Kaidah 2: Imam Al-Ghazali */}
        {absSec >= 126.9 && (
          <div
            style={{
              padding: "36px 34px",
              borderRadius: 24,
              backgroundColor: NIB2_COLORS.surface,
              border: `2.5px solid ${NIB2_COLORS.secondary}`,
              boxShadow: "0 16px 36px rgba(30,30,30,0.08)",
              textAlign: "center",
              opacity: sCard2,
              transform: `translateY(${(1 - sCard2) * 16}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 800, color: NIB2_COLORS.secondary, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Kaidah 2 &bull; Imam Al-Ghazali
            </div>
            <div
              style={{
                ...NIB2_ARABIC_STYLE,
                marginTop: 14,
                fontSize: 66,
                fontWeight: 700,
                color: NIB2_COLORS.accent,
              }}
            >
              عِنْدَهَا لَا بِهَا
            </div>
            <div style={{ marginTop: 14, fontFamily: NIB2_FONTS.serif, fontSize: 28, fontStyle: "italic", color: NIB2_COLORS.muted, lineHeight: 1.45 }}>
              &ldquo;Keterbakaran terjadi <strong>saat bersentuhan</strong> dengan api, bukan diciptakan mandiri oleh zat api itu.&rdquo;
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader } from "../Background";
import { AnimatedCoolFireBg } from "../components/AnimatedCoolFireBg";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SCENES } from "../theme";

export const Scene05LevelDalam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.levelDalam.startSec + frame / fps;

  const sHead = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sL1 = spring({ frame: Math.max(0, Math.round((absSec - 65.2) * fps)), fps, config: NIB2_MOTION.springCalm });
  const sL2 = spring({ frame: Math.max(0, Math.round((absSec - 69.0) * fps)), fps, config: NIB2_MOTION.springSnappy });

  return (
    <AbsoluteFill>
      <AnimatedCoolFireBg dimOverlayOpacity={0.44} bottomVignetteOpacity={0.86} />
      <SceneHeader
        sceneNumber={NIB2_SCENES.levelDalam.number}
        sceneLabel={NIB2_SCENES.levelDalam.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: sHead,
        }}
      >
        <div
          style={{
            fontFamily: NIB2_FONTS.sans,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: NIB2_COLORS.yellowActive,
          }}
        >
          Di Sinilah Bagian Paling Serunya
        </div>
        <div
          style={{
            fontFamily: NIB2_FONTS.serif,
            fontSize: 46,
            fontWeight: 700,
            lineHeight: 1.26,
            color: "#FFF8EB",
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
          }}
        >
          Argumen Syaikh Husain al-Jisr Tidak Runtuh — Hanya Naik Satu Level
        </div>

        {/* Tier 1: BAGAIMANA */}
        {absSec >= 65.2 && (
          <div
            style={{
              marginTop: 18,
              padding: "26px 30px",
              borderRadius: 22,
              backgroundColor: "rgba(10, 26, 40, 0.88)",
              border: "2px solid rgba(92, 225, 230, 0.55)",
              opacity: sL1,
              transform: `translateY(${(1 - sL1) * 16}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 22, fontWeight: 800, color: NIB2_COLORS.coolCyan, letterSpacing: "0.08em" }}>
              LEVEL 1 &bull; RANAH SAINS
            </div>
            <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 36, fontWeight: 700, color: "#FFFFFF" }}>
              &ldquo;Bagaimana&rdquo; Mekanismenya Bekerja?
            </div>
          </div>
        )}

        {/* Tier 2: SIAPA (Al-Mukhasshis) */}
        {absSec >= 69.0 && (
          <div
            style={{
              padding: "30px 30px",
              borderRadius: 22,
              backgroundColor: "rgba(28, 20, 12, 0.9)",
              border: `2.5px solid ${NIB2_COLORS.yellowActive}`,
              boxShadow: "0 18px 42px rgba(255, 209, 102, 0.22)",
              opacity: sL2,
              transform: `translateY(${(1 - sL2) * 18}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 22, fontWeight: 800, color: NIB2_COLORS.yellowActive, letterSpacing: "0.08em" }}>
              LEVEL 2 &bull; RANAH ILMU KALAM
            </div>
            <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 38, fontWeight: 700, color: "#FFF8E1" }}>
              &ldquo;Siapa&rdquo; yang Menetapkan Aturan Mainnya?
            </div>
            <div style={{ marginTop: 8, fontFamily: NIB2_FONTS.sans, fontSize: 24, color: "rgba(255, 240, 200, 0.88)" }}>
              Al-Mukhasshis &bull; Sang Penentu
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

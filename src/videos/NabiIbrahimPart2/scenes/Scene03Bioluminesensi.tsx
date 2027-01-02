import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SAFE_ZONE, NIB2_SCENES } from "../theme";

export const Scene03Bioluminesensi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.bioluminesensi.startSec + frame / fps;

  const sRoot = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sBio = spring({ frame: Math.max(0, Math.round((absSec - 27.6) * fps)), fps, config: NIB2_MOTION.springCalm });
  const sExo = spring({ frame: Math.max(0, Math.round((absSec - 37.8) * fps)), fps, config: NIB2_MOTION.springCalm });

  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.12);

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader
        sceneNumber={NIB2_SCENES.bioluminesensi.number}
        sceneLabel={NIB2_SCENES.bioluminesensi.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 28,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 20,
            backgroundColor: NIB2_COLORS.secondary,
            color: "#FFFDF8",
            textAlign: "center",
            opacity: sRoot,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#D9E4EC" }}>
            Penjelasan Kimia Modern
          </div>
          <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 38, fontWeight: 700 }}>
            Dua Reaksi Cahaya yang Berbeda
          </div>
        </div>

        {/* Kartu 1: Bioluminesensi */}
        {absSec >= 27.6 && (
          <div
            style={{
              padding: "28px 30px",
              borderRadius: 22,
              backgroundColor: NIB2_COLORS.surface,
              border: "2.5px solid #4F8A4B",
              boxShadow: "0 14px 32px rgba(30,30,30,0.07)",
              opacity: sBio,
              transform: `translateY(${(1 - sBio) * 16}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 800, color: "#3C7A38", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  1. Kunang-Kunang
                </div>
                <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 38, fontWeight: 700, color: NIB2_COLORS.text }}>
                  Bioluminesensi
                </div>
                <div style={{ marginTop: 10, fontFamily: NIB2_FONTS.sans, fontSize: 25, lineHeight: 1.45, color: NIB2_COLORS.muted }}>
                  Hampir seluruh energi keluar sebagai <strong style={{ color: "#2F6C2B" }}>cahaya tampak</strong> (dingin, bukan panas).
                </div>
              </div>
              <svg width={116} height={116} viewBox="0 0 116 116">
                <circle cx={58} cy={58} r={42 * pulse} fill="#C8F560" opacity={0.35} />
                <circle cx={58} cy={58} r={24} fill="#76BA52" />
                <circle cx={58} cy={58} r={11} fill="#F9FFD9" />
              </svg>
            </div>
          </div>
        )}

        {/* Kartu 2: Oksidasi Eksotermik */}
        {absSec >= 37.8 && (
          <div
            style={{
              padding: "28px 30px",
              borderRadius: 22,
              backgroundColor: NIB2_COLORS.surface,
              border: `2.5px solid ${NIB2_COLORS.accent}`,
              boxShadow: "0 14px 32px rgba(30,30,30,0.07)",
              opacity: sExo,
              transform: `translateY(${(1 - sExo) * 16}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 800, color: NIB2_COLORS.accent, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  2. Kobaran Api
                </div>
                <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 38, fontWeight: 700, color: NIB2_COLORS.text }}>
                  Oksidasi Eksotermik
                </div>
                <div style={{ marginTop: 10, fontFamily: NIB2_FONTS.sans, fontSize: 25, lineHeight: 1.45, color: NIB2_COLORS.muted }}>
                  Melepaskan <strong style={{ color: NIB2_COLORS.accent }}>energi panas</strong> dalam jumlah yang sangat besar.
                </div>
              </div>
              <svg width={116} height={116} viewBox="0 0 116 116">
                <circle cx={58} cy={58} r={44 * pulse} fill="#FF8C3B" opacity={0.32} />
                <circle cx={58} cy={58} r={25} fill="#E35D25" />
                <circle cx={58} cy={58} r={11} fill="#FFE99E" />
              </svg>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

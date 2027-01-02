import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SAFE_ZONE, NIB2_SCENES } from "../theme";

export const Scene09Sunnatullah: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.sunnatullah.startSec + frame / fps;

  const sRoot = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sKhariq = spring({ frame: Math.max(0, Math.round((absSec - 148.4) * fps)), fps, config: NIB2_MOTION.springCalm });
  const sSunnah = spring({ frame: Math.max(0, Math.round((absSec - 152.9) * fps)), fps, config: NIB2_MOTION.springCalm });
  const sIbrahim = spring({ frame: Math.max(0, Math.round((absSec - 158.4) * fps)), fps, config: NIB2_MOTION.springSnappy });

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader
        sceneNumber={NIB2_SCENES.sunnatullah.number}
        sceneLabel={NIB2_SCENES.sunnatullah.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 32,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Root Node */}
        <div
          style={{
            width: "100%",
            padding: "24px 30px",
            borderRadius: 20,
            backgroundColor: NIB2_COLORS.secondary,
            color: "#FFFDF8",
            textAlign: "center",
            opacity: sRoot,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#D9E4EC" }}>
            Tasyjir Kesimpulan
          </div>
          <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 38, fontWeight: 700 }}>
            Pola Normal &amp; Pengecualian
          </div>
        </div>

        {/* Kartu Tugas Sains */}
        <div
          style={{
            width: "100%",
            padding: "22px 28px",
            borderRadius: 20,
            backgroundColor: NIB2_COLORS.surface,
            border: `2px solid ${NIB2_COLORS.border}`,
            borderLeft: `7px solid ${NIB2_COLORS.secondary}`,
            fontFamily: NIB2_FONTS.sans,
            fontSize: 25,
            lineHeight: 1.45,
            color: NIB2_COLORS.text,
            opacity: sRoot,
          }}
        >
          <strong>Tugas sains</strong> mencatat pola yang berulang di kondisi normal — bukan melarang Sang Pembuat hukum alam membuat pengecualian.
        </div>

        {/* 2 Cabang */}
        <div style={{ display: "flex", gap: 20, width: "100%" }}>
          {/* Sunnatullah */}
          <div
            style={{
              flex: 1,
              padding: "26px 22px",
              borderRadius: 22,
              backgroundColor: "#EEF3F7",
              border: `2.5px solid ${NIB2_COLORS.secondary}`,
              opacity: absSec >= 152.9 ? sSunnah : 0.2,
              transform: `translateY(${absSec >= 152.9 ? (1 - sSunnah) * 14 : 0}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: NIB2_COLORS.secondary, textTransform: "uppercase" }}>
              Kondisi Normal
            </div>
            <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 32, fontWeight: 700, color: NIB2_COLORS.text }}>
              Sunnatullah
            </div>
            <div style={{ marginTop: 10, fontFamily: NIB2_FONTS.sans, fontSize: 23, color: NIB2_COLORS.muted, lineHeight: 1.45 }}>
              Hukum fisika &amp; kimia tetap berlaku teratur.
            </div>
          </div>

          {/* Khariqul 'Adah */}
          <div
            style={{
              flex: 1,
              padding: "26px 22px",
              borderRadius: 22,
              backgroundColor: "#FDF3EC",
              border: `2.5px solid ${NIB2_COLORS.accent}`,
              opacity: absSec >= 148.4 ? sKhariq : 0.2,
              transform: `translateY(${absSec >= 148.4 ? (1 - sKhariq) * 14 : 0}px)`,
            }}
          >
            <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: NIB2_COLORS.accent, textTransform: "uppercase" }}>
              Pengecualian
            </div>
            <div style={{ marginTop: 6, fontFamily: NIB2_FONTS.serif, fontSize: 32, fontWeight: 700, color: NIB2_COLORS.text }}>
              Khariqul &apos;Adah
            </div>
            <div style={{ marginTop: 10, fontFamily: NIB2_FONTS.sans, fontSize: 23, color: NIB2_COLORS.muted, lineHeight: 1.45 }}>
              Kehendak khusus Sang Pencipta hukum alam.
            </div>
          </div>
        </div>

        {/* Highlight Nabi Ibrahim AS */}
        {absSec >= 158.4 && (
          <div
            style={{
              width: "100%",
              padding: "22px 28px",
              borderRadius: 18,
              backgroundColor: NIB2_COLORS.accent,
              color: "#FFFDF8",
              textAlign: "center",
              fontFamily: NIB2_FONTS.serif,
              fontSize: 31,
              fontWeight: 700,
              boxShadow: "0 14px 32px rgba(184,93,67,0.3)",
              opacity: sIbrahim,
              transform: `scale(${0.94 + 0.06 * sIbrahim})`,
            }}
          >
            Dinginnya api Nabi Ibrahim AS = Khariqul &apos;Adah
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

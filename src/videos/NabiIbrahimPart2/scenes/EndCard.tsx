import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_KITAB_COVERS, NIB2_MOTION, NIB2_SAFE_ZONE } from "../theme";

const COVERS = [
  { src: NIB2_KITAB_COVERS.husun, title: "Al-Hushun Al-Hamidiyah", author: "Syaikh Husain al-Jisr", zoom: 1.0 },
  { src: NIB2_KITAB_COVERS.tahafut, title: "Tahafutul Falasifah", author: "Imam Al-Ghazali", zoom: 1.28 },
  { src: NIB2_KITAB_COVERS.tuhfatulMurid, title: "Tuhfatul Murid", author: "Syaikh Ibrahim al-Bajuri", zoom: 1.0 },
] as const;

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader sceneNumber="RUJUKAN UTAMA" sceneLabel="Tamat" tone="light" />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 60,
          left: 56,
          right: 56,
          bottom: NIB2_SAFE_ZONE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 38,
          opacity: s,
          transform: `translateY(${(1 - s) * 18}px)`,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 23, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: NIB2_COLORS.accent }}>
            Rujukan Utama
          </div>
          <div style={{ marginTop: 8, fontFamily: NIB2_FONTS.serif, fontSize: 44, fontWeight: 700, color: NIB2_COLORS.text }}>
            Akidah Ahlussunnah
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "row", justifyContent: "center", gap: 24, width: "100%" }}>
          {COVERS.map((c, idx) => (
            <div key={idx} style={{ width: 290, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 274,
                  height: 396,
                  borderRadius: 14,
                  overflow: "hidden",
                  border: `3px solid ${NIB2_COLORS.gold}`,
                  boxShadow: "0 20px 44px rgba(30,22,14,0.22)",
                  backgroundColor: "#FFFDF8",
                }}
              >
                <Img
                  src={staticFile(c.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "50% 48%",
                    transform: c.zoom > 1 ? `scale(${c.zoom})` : undefined,
                    display: "block",
                  }}
                />
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: NIB2_FONTS.serif, fontSize: 22, fontWeight: 700, color: NIB2_COLORS.text, lineHeight: 1.25 }}>
                  {c.title}
                </div>
                <div style={{ marginTop: 4, fontFamily: NIB2_FONTS.sans, fontSize: 18, fontWeight: 600, color: NIB2_COLORS.muted }}>
                  {c.author}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: "16px 40px",
            borderRadius: 999,
            backgroundColor: NIB2_COLORS.secondary,
            color: "#FFFDF8",
            fontFamily: NIB2_FONTS.sans,
            fontSize: 28,
            fontWeight: 800,
            boxShadow: "0 12px 26px rgba(74,93,110,0.25)",
          }}
        >
          Tamat &bull; Wallāhu A&apos;lam
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_KITAB_COVERS, NIB2_MOTION, NIB2_SAFE_ZONE, NIB2_SCENES } from "../theme";

/**
 * Scene 07 — Konsensus 3 Kitab Akidah Ahlussunnah (105.60 -> 118.20s, 378f).
 * Jejer 3 sampul kitab berdampingan tepat saat masing-masing disebut narator:
 * 1. Al-Hushun Al-Hamidiyah (Syaikh Husain al-Jisr) ~108.4s
 * 2. Tahafutul Falasifah (Imam Al-Ghazali) ~110.2s
 * 3. Tuhfatul Murid (Syaikh Ibrahim al-Bajuri) ~113.3s
 */
const BOOKS = [
  {
    src: NIB2_KITAB_COVERS.husun,
    title: "Al-Hushun Al-Hamidiyah",
    author: "Syaikh Husain al-Jisr",
    sec: 108.4,
    zoom: 1.0,
  },
  {
    src: NIB2_KITAB_COVERS.tahafut,
    title: "Tahafutul Falasifah",
    author: "Imam Al-Ghazali",
    sec: 110.2,
    zoom: 1.28, // crop tepi meja abu-abu pada foto asli agar seragam full-bleed
  },
  {
    src: NIB2_KITAB_COVERS.tuhfatulMurid,
    title: "Tuhfatul Murid",
    author: "Syaikh Ibrahim al-Bajuri",
    sec: 113.3,
    zoom: 1.0,
  },
] as const;

export const Scene07TigaKitab: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.tigaKitab.startSec + frame / fps;

  const sHead = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sFooter = spring({
    frame: Math.max(0, Math.round((absSec - 116.3) * fps)),
    fps,
    config: NIB2_MOTION.springSnappy,
  });

  return (
    <AbsoluteFill>
      <EditorialBg />
      <SceneHeader
        sceneNumber={NIB2_SCENES.tigaKitab.number}
        sceneLabel={NIB2_SCENES.tigaKitab.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB2_SAFE_ZONE.top + 38,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", opacity: sHead }}>
          <div
            style={{
              fontFamily: NIB2_FONTS.sans,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: NIB2_COLORS.accent,
            }}
          >
            Prinsip Akidah Ahlussunnah
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: NIB2_FONTS.serif,
              fontSize: 46,
              fontWeight: 700,
              color: NIB2_COLORS.text,
            }}
          >
            Tiga Rujukan Utama
          </div>
        </div>

        {/* Jejer 3 Sampul Kitab Berdampingan (slot tetap agar tidak melompat) */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 24,
            width: "100%",
          }}
        >
          {BOOKS.map((b, idx) => {
            const shown = absSec >= b.sec;
            const s = spring({
              frame: Math.max(0, Math.round((absSec - b.sec) * fps)),
              fps,
              config: NIB2_MOTION.springCalm,
            });
            return (
              <div
                key={idx}
                style={{
                  width: 300,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  opacity: shown ? s : 0,
                  transform: `translateY(${shown ? (1 - s) * 28 : 28}px) scale(${shown ? 0.94 + 0.06 * s : 0.94})`,
                }}
              >
                <div
                  style={{
                    width: 288,
                    height: 416,
                    borderRadius: 14,
                    overflow: "hidden",
                    border: `3px solid ${NIB2_COLORS.gold}`,
                    boxShadow: "0 20px 42px rgba(30, 22, 14, 0.22)",
                    backgroundColor: "#FFFDF8",
                  }}
                >
                  <Img
                    src={staticFile(b.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "50% 48%",
                      transform: b.zoom > 1 ? `scale(${b.zoom})` : undefined,
                      display: "block",
                    }}
                  />
                </div>
                <div style={{ textAlign: "center", paddingLeft: 4, paddingRight: 4 }}>
                  <div
                    style={{
                      fontFamily: NIB2_FONTS.serif,
                      fontSize: 23,
                      fontWeight: 700,
                      color: NIB2_COLORS.text,
                      lineHeight: 1.28,
                    }}
                  >
                    {b.title}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: NIB2_FONTS.sans,
                      fontSize: 19,
                      fontWeight: 600,
                      color: NIB2_COLORS.muted,
                    }}
                  >
                    {b.author}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Takeaway Banner */}
        {absSec >= 116.3 && (
          <div
            style={{
              marginTop: 12,
              padding: "18px 36px",
              borderRadius: 999,
              backgroundColor: NIB2_COLORS.secondary,
              color: "#FFFDF8",
              fontFamily: NIB2_FONTS.serif,
              fontSize: 30,
              fontWeight: 700,
              boxShadow: "0 14px 30px rgba(74,93,110,0.25)",
              opacity: sFooter,
              transform: `scale(${0.94 + 0.06 * sFooter})`,
            }}
          >
            Tetap Kokoh Sampai Hari Ini
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

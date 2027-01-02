import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_ARABIC_STYLE,
  NIB1_COLORS,
  NIB1_FONT_SIZES,
  NIB1_FONTS,
  NIB1_MOTION,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 03 — Firman Allah Ta'ala QS. Al-Anbiya': 69 (19.80 -> 36.80s, 510f).
 * Sinkron dengan subtitles.json:
 * - 24.56s: قُلْنَا يَا نَارُ
 * - 25.96s: كُونِي بَرْدًا وَسَلَامًا
 * - 28.28s: عَلَىٰ إِبْرَاهِيمَ
 * - 30.68s: Terjemahan masuk
 */
export const Scene03Quran: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.quran.startSec + frame / fps;

  const cardSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const p1 = absSec >= 24.04 ? 1 : 0;
  const p2 = absSec >= 25.54 ? 1 : 0;
  const p3 = absSec >= 27.84 ? 1 : 0;

  const transSpring = spring({
    frame: Math.max(0, Math.round((absSec - 30.23) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber={NIB1_SCENES.quran.number}
        sceneLabel={NIB1_SCENES.quran.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top + 40,
          left: NIB1_SAFE_ZONE.left,
          right: NIB1_SAFE_ZONE.right,
          bottom: NIB1_SAFE_ZONE.bottom + 90,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 32,
        }}
      >
        {/* Judul Surah */}
        <div
          style={{
            textAlign: "center",
            opacity: cardSpring,
            transform: `translateY(${(1 - cardSpring) * 16}px)`,
          }}
        >
          <div
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: NIB1_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: NIB1_COLORS.accent,
            }}
          >
            Al-Qur&apos;an Al-Karim
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: NIB1_FONTS.serif,
              fontSize: 52,
              fontWeight: 700,
              color: NIB1_COLORS.text,
            }}
          >
            QS. Al-Anbiya&apos; : 69
          </div>
        </div>

        {/* Kartu Ayat Arab Amiri Bold RTL */}
        <div
          style={{
            padding: "46px 38px",
            borderRadius: 24,
            backgroundColor: NIB1_COLORS.surface,
            border: `2.5px solid ${NIB1_COLORS.gold}`,
            boxShadow: "0 18px 42px rgba(30, 30, 30, 0.08)",
            textAlign: "center",
            opacity: cardSpring,
          }}
        >
          <div
            style={{
              ...NIB1_ARABIC_STYLE,
              fontSize: 64,
              fontWeight: 700,
              color: NIB1_COLORS.text,
              lineHeight: 2.0,
            }}
          >
            <span style={{ opacity: p1 ? 1 : 0.22 }}>قُلْنَا يَا نَارُ </span>
            <span
              style={{
                opacity: p2 ? 1 : 0.22,
                color: p2 ? NIB1_COLORS.accent : NIB1_COLORS.text,
              }}
            >
              كُونِي بَرْدًا وَسَلَامًا{" "}
            </span>
            <span style={{ opacity: p3 ? 1 : 0.22 }}>عَلَىٰ إِبْرَاهِيمَ</span>
          </div>
        </div>

        {/* Kapsul Terjemahan (muncul saat narator membaca "Artinya...") */}
        {absSec >= 30.23 && (
          <div
            style={{
              padding: "28px 34px",
              borderRadius: 20,
              backgroundColor: "rgba(255, 253, 248, 0.96)",
              border: `1.5px solid ${NIB1_COLORS.border}`,
              borderLeft: `7px solid ${NIB1_COLORS.accent}`,
              boxShadow: "0 12px 28px rgba(30,30,30,0.06)",
              opacity: transSpring,
              transform: `translateY(${(1 - transSpring) * 14}px)`,
            }}
          >
            <div
              style={{
                fontFamily: NIB1_FONTS.serif,
                fontSize: 32,
                fontStyle: "italic",
                lineHeight: 1.5,
                color: NIB1_COLORS.text,
              }}
            >
              &ldquo;Kami berfirman: Wahai api, jadilah dingin dan penyelamat
              bagi Ibrahim.&rdquo;
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

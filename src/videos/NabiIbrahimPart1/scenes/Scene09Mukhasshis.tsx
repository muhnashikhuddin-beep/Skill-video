import React from "react";
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KitabCameraHighlight } from "../../../components/KitabCameraHighlight";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_ARABIC_STYLE,
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_MOTION,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 09 — Titik Kunci Ilmu Kalam: Al-Mukhasshis (143.80 -> 161.40s, 528f).
 * - 143.80..150.20s: Tasyjir Kesimpulan (Benda Mati → Tidak Bisa Buat Aturan → Pasti Ada Sang Penentu).
 * - 150.20..161.40s: KitabCameraHighlight Hal. 75 ("ولا بد من مخصص... ذلك المخصص هو الله تعالى").
 */
export const Scene09Mukhasshis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.mukhasshis.startSec + frame / fps;

  const kitabStartFrame = Math.round((149.74 - NIB1_SCENES.mukhasshis.startSec) * fps); // 186f
  const isKitabPhase = frame >= kitabStartFrame;

  const s1 = spring({
    frame: Math.max(0, Math.round((absSec - 145.14) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const s2 = spring({
    frame: Math.max(0, Math.round((absSec - 148.04) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber={NIB1_SCENES.mukhasshis.number}
        sceneLabel={NIB1_SCENES.mukhasshis.label}
        tone="light"
      />

      {!isKitabPhase ? (
        <div
          style={{
            position: "absolute",
            top: NIB1_SAFE_ZONE.top + 40,
            left: 65,
            right: 65,
            bottom: NIB1_SAFE_ZONE.bottom + 80,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 920,
              padding: "30px 34px",
              borderRadius: 22,
              backgroundColor: NIB1_COLORS.surface,
              border: `2px solid ${NIB1_COLORS.border}`,
              textAlign: "center",
              opacity: s1,
            }}
          >
            <div
              style={{
                fontFamily: NIB1_FONTS.sans,
                fontSize: 22,
                fontWeight: 700,
                color: NIB1_COLORS.accent,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Titik Kunci Ilmu Kalam
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.serif,
                fontSize: 40,
                fontWeight: 700,
                color: NIB1_COLORS.text,
              }}
            >
              Benda Mati Tak Membuat Aturannya Sendiri
            </div>
          </div>

          {absSec >= 148.04 && (
            <>
              <div
                style={{
                  width: 4,
                  height: 44,
                  backgroundColor: NIB1_COLORS.accent,
                  opacity: s2,
                }}
              />
              <div
                style={{
                  width: "100%",
                  maxWidth: 920,
                  padding: "34px 34px",
                  borderRadius: 24,
                  backgroundColor: NIB1_COLORS.secondary,
                  color: "#FFFDF8",
                  textAlign: "center",
                  boxShadow: "0 18px 40px rgba(74,93,110,0.24)",
                  opacity: s2,
                  transform: `translateY(${(1 - s2) * 16}px)`,
                }}
              >
                <div
                  style={{
                    ...NIB1_ARABIC_STYLE,
                    fontSize: 58,
                    fontWeight: 700,
                    color: NIB1_COLORS.gold,
                  }}
                >
                  المُخَصِّص
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: NIB1_FONTS.serif,
                    fontSize: 38,
                    fontWeight: 700,
                  }}
                >
                  Pasti Ada Sang Penentu
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <Sequence from={kitabStartFrame}>
          <KitabCameraHighlight
            image={NIB1_KITAB_ASSETS.mukhasshisIbarot}
            aspectRatio={NIB1_KITAB_ASSETS.mukhasshisAspect}
            highlights={[...NIB1_KITAB_ASSETS.mukhasshisHighlights]}
            absTimeSec={absSec}
            headerTitle="Al-Mukhasshis • Al-Hushun Al-Hamidiyah (Hlm. 75)"
            coverImage={NIB1_KITAB_ASSETS.coverHusun}
            footerBadge="Al-Mukhasshis: Allah Ta'ala yang menetapkan sifat & hukum pada setiap benda."
            scanPaddingY={22}
            scanPaddingX={16}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

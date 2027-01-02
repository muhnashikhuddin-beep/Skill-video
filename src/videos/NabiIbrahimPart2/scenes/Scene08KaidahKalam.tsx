import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EditorialBg, SceneHeader } from "../Background";
import {
  NIB2_ARABIC_STYLE,
  NIB2_COLORS,
  NIB2_FONTS,
  NIB2_KITAB_COVERS,
  NIB2_MOTION,
  NIB2_SAFE_ZONE,
  NIB2_SCENES,
} from "../theme";

const TAHAFUT_SCAN = "images/nabi-ibrahim/kitab-tahafut-240.png";
const TAHAFUT_ASPECT = 5.0155;
const TAHAFUT_HIGHLIGHTS = [
  { leftPct: 19.95, topPct: 37.8, widthPct: 43.8, heightPct: 24.39, startSec: 130.0, endSec: 132.4 },
  { leftPct: 0.49, topPct: 37.8, widthPct: 16.06, heightPct: 24.39, startSec: 135.8, endSec: 136.6 },
  { leftPct: 82.97, topPct: 67.07, widthPct: 16.3, heightPct: 28.05, startSec: 136.6, endSec: 137.8 },
];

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

  const scanW = 868;
  const scanH = Math.round(scanW / TAHAFUT_ASPECT);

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
          top: NIB2_SAFE_ZONE.top + 28,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Kaidah 1 */}
        <div
          style={{
            padding: "28px 30px",
            borderRadius: 22,
            backgroundColor: NIB2_COLORS.surface,
            border: `2.5px solid ${NIB2_COLORS.gold}`,
            boxShadow: "0 14px 32px rgba(30,30,30,0.07)",
            textAlign: "center",
            opacity: sCard1,
            transform: `translateY(${(1 - sCard1) * 14}px)`,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: NIB2_COLORS.accent, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Kaidah 1 &bull; Sifat Api
          </div>
          <div
            style={{
              ...NIB2_ARABIC_STYLE,
              marginTop: 8,
              fontSize: 58,
              fontWeight: 700,
              color: NIB2_COLORS.text,
            }}
          >
            لَا تُحْرِقُ بِطَبْعِهَا
          </div>
          <div style={{ marginTop: 8, fontFamily: NIB2_FONTS.serif, fontSize: 25, fontStyle: "italic", color: NIB2_COLORS.muted, lineHeight: 1.4 }}>
            &ldquo;Api tidak membakar dengan tabiat atau kemauannya sendiri.&rdquo;
          </div>
        </div>

        {/* Kaidah 2: Imam Al-Ghazali + Scan Tahafutul Falasifah Hlm. 240 */}
        {absSec >= 126.9 && (
          <div
            style={{
              padding: "28px 28px 30px",
              borderRadius: 24,
              backgroundColor: NIB2_COLORS.surface,
              border: `2.5px solid ${NIB2_COLORS.secondary}`,
              boxShadow: "0 16px 38px rgba(30,30,30,0.09)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              opacity: sCard2,
              transform: `translateY(${(1 - sCard2) * 16}px)`,
            }}
          >
            {/* Header baris sampul mini + judul kitab */}
            <div style={{ display: "flex", alignItems: "center", gap: 18, width: "100%" }}>
              <div
                style={{
                  width: 68,
                  height: 98,
                  borderRadius: 8,
                  overflow: "hidden",
                  border: `2px solid ${NIB2_COLORS.gold}`,
                  flexShrink: 0,
                }}
              >
                <Img
                  src={staticFile(NIB2_KITAB_COVERS.tahafut)}
                  style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.28)" }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 20, fontWeight: 800, color: NIB2_COLORS.secondary, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Kaidah 2 &bull; Imam Al-Ghazali
                </div>
                <div style={{ fontFamily: NIB2_FONTS.serif, fontSize: 28, fontWeight: 700, color: NIB2_COLORS.text, marginTop: 2 }}>
                  Tahafutul Falasifah &bull; Hlm. 240
                </div>
                <div style={{ ...NIB2_ARABIC_STYLE, fontSize: 40, fontWeight: 700, color: NIB2_COLORS.accent, lineHeight: 1.4 }}>
                  عِنْدَهَا لَا بِهَا
                </div>
              </div>
            </div>

            {/* Scan ibarot asli ber-padding lega + stabilo #FFDC36 RTL */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                padding: "22px 14px",
                borderRadius: 12,
                boxShadow: "0 2px 10px rgba(30,22,14,0.08)",
              }}
            >
              <div style={{ position: "relative", width: scanW, height: scanH }}>
                <Img
                  src={staticFile(TAHAFUT_SCAN)}
                  style={{ width: scanW, height: scanH, display: "block" }}
                />
                {TAHAFUT_HIGHLIGHTS.map((hl, idx) => {
                  const p = interpolate(absSec, [hl.startSec, hl.endSec], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (p <= 0) return null;
                  return (
                    <div
                      key={idx}
                      style={{
                        position: "absolute",
                        left: `${hl.leftPct}%`,
                        top: `${hl.topPct}%`,
                        width: `${hl.widthPct}%`,
                        height: `${hl.heightPct}%`,
                        backgroundColor: "#FFDC36",
                        mixBlendMode: "multiply",
                        transformOrigin: "right center",
                        transform: `scaleX(${p})`,
                        borderRadius: 4,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div style={{ textAlign: "center", fontFamily: NIB2_FONTS.serif, fontSize: 25, fontStyle: "italic", color: NIB2_COLORS.muted, lineHeight: 1.42 }}>
              &ldquo;Penyaksian hanya menunjukkan kejadian <strong>saat bersentuhan</strong> dengan api (<em>&apos;indahā</em>), bukan disebabkan mandiri olehnya (<em>lā bihā</em>).&rdquo;
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

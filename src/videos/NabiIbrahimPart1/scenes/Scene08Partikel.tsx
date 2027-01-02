import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_MOTION,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 08 — Logika Sains 2: Tasyjir Gerak Partikel & Kitab Hal. 75 (125.50 -> 143.80s, 549f).
 * - 125.88s: Root "Jika Pembakaran = Gerak Partikel + Oksigen..."
 * - 133.48s: Cabang 1 "Gerak Partikel A → Panas Membakar" (بالحرارة والاحراق)
 * - 137.52s: Cabang 2 "Gerak Partikel B → Dingin Ekstrem Membekukan Air" (بالبرودة والتجميد)
 * - 141.96s: Pertanyaan Kunci "Siapa yang menentukan beda hasilnya?"
 */
export const Scene08Partikel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.partikel.startSec + frame / fps;

  const sRoot = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sBranch1 = spring({
    frame: Math.max(0, Math.round((absSec - 133.2) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sBranch2 = spring({
    frame: Math.max(0, Math.round((absSec - 137.3) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sQuestion = spring({
    frame: Math.max(0, Math.round((absSec - 141.8) * fps)),
    fps,
    config: NIB1_MOTION.springSnappy,
  });

  const showB1 = absSec >= 133.2;
  const showB2 = absSec >= 137.3;
  const showQ = absSec >= 141.8;

  const scanH = Math.round(920 / NIB1_KITAB_ASSETS.partikelAspect);

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber={NIB1_SCENES.partikel.number}
        sceneLabel={NIB1_SCENES.partikel.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top + 22,
          left: 65,
          right: 65,
          bottom: NIB1_SAFE_ZONE.bottom + 80,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Root Node Tasyjir */}
        <div
          style={{
            width: "100%",
            maxWidth: 940,
            padding: "20px 28px",
            borderRadius: 20,
            backgroundColor: NIB1_COLORS.secondary,
            color: "#FFFDF8",
            textAlign: "center",
            opacity: sRoot,
          }}
        >
          <div
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#D9E4EC",
            }}
          >
            Tasyjir Bantahan Kedua
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: NIB1_FONTS.serif,
              fontSize: 36,
              fontWeight: 700,
            }}
          >
            Sama-Sama Gerak Partikel...
          </div>
        </div>

        {/* Dua Cabang Berlawanan */}
        {showB1 && (
          <div
            style={{
              width: 4,
              height: 26,
              backgroundColor: NIB1_COLORS.accent,
              opacity: sBranch1,
            }}
          />
        )}

        <div
          style={{
            width: "100%",
            maxWidth: 940,
            display: "flex",
            gap: 20,
          }}
        >
          {showB1 && (
            <div
              style={{
                flex: 1,
                padding: "22px 22px",
                borderRadius: 20,
                backgroundColor: "#FDF3EC",
                border: `2.5px solid ${NIB1_COLORS.accent}`,
                opacity: sBranch1,
                transform: `translateY(${(1 - sBranch1) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: 20,
                  fontWeight: 800,
                  color: NIB1_COLORS.accent,
                  textTransform: "uppercase",
                }}
              >
                Gerak Partikel 1
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: NIB1_FONTS.serif,
                  fontSize: 30,
                  fontWeight: 700,
                  color: NIB1_COLORS.text,
                }}
              >
                Panas Membakar
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: 22,
                  color: NIB1_COLORS.muted,
                }}
              >
                Menghasilkan api &amp; suhu tinggi
              </div>
            </div>
          )}

          {showB2 && (
            <div
              style={{
                flex: 1,
                padding: "22px 22px",
                borderRadius: 20,
                backgroundColor: "#EDF6FC",
                border: "2.5px solid #2C7DA0",
                opacity: sBranch2,
                transform: `translateY(${(1 - sBranch2) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#2C7DA0",
                  textTransform: "uppercase",
                }}
              >
                Gerak Partikel 2
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: NIB1_FONTS.serif,
                  fontSize: 30,
                  fontWeight: 700,
                  color: NIB1_COLORS.text,
                }}
              >
                Dingin Ekstrem
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: 22,
                  color: NIB1_COLORS.muted,
                }}
              >
                Membekukan air menjadi es
              </div>
            </div>
          )}
        </div>

        {/* Cuplikan Scan Kitab Hal. 75 dengan Stabilo RTL */}
        <div
          style={{
            marginTop: 28,
            width: 940,
            padding: "20px 10px",
            borderRadius: 20,
            backgroundColor: NIB1_COLORS.surface,
            border: `2px solid ${NIB1_COLORS.gold}`,
            boxShadow: "0 12px 28px rgba(30,30,30,0.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              fontFamily: NIB1_FONTS.serif,
              fontSize: 24,
              fontWeight: 700,
              color: NIB1_COLORS.secondary,
            }}
          >
            Al-Hushun Al-Hamidiyah • Hlm. 75
          </div>

          <div style={{ position: "relative", width: 920, height: scanH }}>
            <Img
              src={staticFile(NIB1_KITAB_ASSETS.partikelIbarot)}
              style={{ width: 920, height: scanH, display: "block" }}
            />
            {NIB1_KITAB_ASSETS.partikelHighlights.map((hl, idx) => {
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
                    backgroundColor: NIB1_COLORS.highlighter,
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

        {/* Pertanyaan Kunci di bawah */}
        {showQ && (
          <div
            style={{
              marginTop: 26,
              width: "100%",
              maxWidth: 940,
              padding: "20px 28px",
              borderRadius: 18,
              backgroundColor: NIB1_COLORS.accent,
              color: "#FFFDF8",
              textAlign: "center",
              fontFamily: NIB1_FONTS.serif,
              fontSize: 34,
              fontWeight: 700,
              boxShadow: "0 14px 30px rgba(184,93,67,0.3)",
              opacity: sQuestion,
              transform: `scale(${0.94 + 0.06 * sQuestion})`,
            }}
          >
            Siapa yang Menentukan Beda Hasilnya?
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

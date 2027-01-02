import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EditorialBackground } from "../Background";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONT_SIZES,
  NIB1_FONTS,
  NIB1_MOTION,
  NIB1_SAFE_ZONE,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 05 — Tasyjir Dua Teori Sains Abad ke-19 (51.20 -> 88.20s, 1110f).
 * Sinkron ketat dengan subtitles.json:
 * - 56.22s: Root Tasyjir "Dua Teori Populer Api & Panas"
 * - 59.90s: Cabang 1 "Teori Oksidasi" (Antoine Lavoisier — Traité Élémentaire de Chimie)
 * - 67.28s: Sub-cabang 1 "Zat + Gas Oksigen (O₂) → Reaksi Pembakaran"
 * - 72.32s: Cabang 2 "Teori Gerak Panas" (John Tyndall & James Clerk Maxwell)
 * - 84.80s: Sub-cabang 2 "Gerak Partikel Kecil → Panas"
 */
export const Scene05DuaTeori: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.duaTeori.startSec + frame / fps;

  const sRoot = spring({
    frame: Math.max(0, Math.round((absSec - 51.73) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sC1 = spring({
    frame: Math.max(0, Math.round((absSec - 59.44) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sC1Detail = spring({
    frame: Math.max(0, Math.round((absSec - 66.83) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sC2 = spring({
    frame: Math.max(0, Math.round((absSec - 71.94) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sC2Detail = spring({
    frame: Math.max(0, Math.round((absSec - 84.33) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const showC1 = absSec >= 59.44;
  const showC1Detail = absSec >= 66.83;
  const showC2 = absSec >= 71.94;
  const showC2Detail = absSec >= 84.33;

  // Animasi partikel bergetar deterministik untuk cabang 2
  const vib = (idx: number) => Math.sin(frame * 0.45 + idx * 1.9) * 7;

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber={NIB1_SCENES.duaTeori.number}
        sceneLabel={NIB1_SCENES.duaTeori.label}
        tone="light"
      />

      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top + 28,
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
            padding: "24px 32px",
            borderRadius: 20,
            backgroundColor: NIB1_COLORS.secondary,
            color: "#FFFDF8",
            textAlign: "center",
            boxShadow: "0 14px 32px rgba(74,93,110,0.22)",
            opacity: sRoot,
            transform: `translateY(${(1 - sRoot) * 14}px)`,
          }}
        >
          <div
            style={{
              fontFamily: NIB1_FONTS.sans,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: "#D9E4EC",
            }}
          >
            Tasyjir Sains Abad ke-19
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: NIB1_FONTS.serif,
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            Dua Teori Api &amp; Panas
          </div>
        </div>

        {/* Sub-kartu konteks awal (~9 detik pertama sebelum kartu Lavoisier muncul) */}
        {!showC1 && (
          <div
            style={{
              marginTop: 32,
              width: "100%",
              maxWidth: 940,
              padding: "30px 34px",
              borderRadius: 22,
              backgroundColor: NIB1_COLORS.surface,
              border: `2px solid ${NIB1_COLORS.gold}`,
              borderLeft: `8px solid ${NIB1_COLORS.accent}`,
              boxShadow: "0 14px 32px rgba(30,30,30,0.07)",
              textAlign: "left",
              opacity: sRoot,
              transform: `translateY(${(1 - sRoot) * 14}px)`,
            }}
          >
            <div
              style={{
                fontFamily: NIB1_FONTS.sans,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: NIB1_COLORS.accent,
              }}
            >
              Konteks Sejarah
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.serif,
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.38,
                color: NIB1_COLORS.text,
              }}
            >
              Abad ke-19 &bull; Buku Fisika &amp; Kimia Eropa Mulai Ramai Dipelajari
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB1_FONTS.sans,
                fontSize: 25,
                lineHeight: 1.45,
                color: NIB1_COLORS.muted,
              }}
            >
              Dua teori populer tentang api dan panas ramai dibahas oleh para pelajar di masa Syaikh Husain al-Jisr.
            </div>
          </div>
        )}

        {/* Garis vertikal dari root -> muncul hanya saat cabang 1 masuk */}
        {showC1 && (
          <div
            style={{
              width: 4,
              height: 34,
              backgroundColor: NIB1_COLORS.accent,
              opacity: sC1,
            }}
          />
        )}

        {/* Cabang 1: Teori Oksidasi */}
        {showC1 && (
          <div
            style={{
              width: "100%",
              maxWidth: 940,
              padding: "26px 30px",
              borderRadius: 22,
              backgroundColor: NIB1_COLORS.surface,
              border: `2.5px solid ${NIB1_COLORS.accent}`,
              boxShadow: "0 14px 30px rgba(30,30,30,0.07)",
              opacity: sC1,
              transform: `translateY(${(1 - sC1) * 16}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: NIB1_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 800,
                    color: NIB1_COLORS.accent,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  1. Teori Oksidasi
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: NIB1_FONTS.serif,
                    fontSize: 34,
                    fontWeight: 700,
                    color: NIB1_COLORS.text,
                  }}
                >
                  Antoine Lavoisier
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: NIB1_FONTS.sans,
                    fontSize: 24,
                    fontStyle: "italic",
                    color: NIB1_COLORS.muted,
                  }}
                >
                  Traité Élémentaire de Chimie
                </div>
              </div>

              {/* Ikon Molekul O2 */}
              <svg width={120} height={80} viewBox="0 0 120 80">
                <circle cx={40} cy={40} r={22} fill={NIB1_COLORS.accent} opacity={0.9} />
                <circle cx={80} cy={40} r={22} fill={NIB1_COLORS.accent} opacity={0.9} />
                <text
                  x={40}
                  y={47}
                  textAnchor="middle"
                  fill="#FFF"
                  fontSize={22}
                  fontWeight={800}
                  fontFamily={NIB1_FONTS.sans}
                >
                  O
                </text>
                <text
                  x={80}
                  y={47}
                  textAnchor="middle"
                  fill="#FFF"
                  fontSize={22}
                  fontWeight={800}
                  fontFamily={NIB1_FONTS.sans}
                >
                  O
                </text>
              </svg>
            </div>

            {showC1Detail && (
              <div
                style={{
                  marginTop: 18,
                  padding: "16px 20px",
                  borderRadius: 14,
                  backgroundColor: "#FDF4EF",
                  borderLeft: `6px solid ${NIB1_COLORS.accent}`,
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: 26,
                  fontWeight: 600,
                  color: NIB1_COLORS.text,
                  opacity: sC1Detail,
                }}
              >
                Zat + Gas Oksigen (O₂) → Reaksi Pembakaran
              </div>
            )}
          </div>
        )}

        {/* Garis penghubung ke Cabang 2 -> hanya tampil saat Cabang 2 masuk */}
        {showC2 && (
          <div
            style={{
              width: 4,
              height: 34,
              backgroundColor: NIB1_COLORS.secondary,
              opacity: sC2,
            }}
          />
        )}

        {/* Cabang 2: Teori Gerak Panas */}
        {showC2 && (
          <div
            style={{
              width: "100%",
              maxWidth: 940,
              padding: "26px 30px",
              borderRadius: 22,
              backgroundColor: NIB1_COLORS.surface,
              border: `2.5px solid ${NIB1_COLORS.secondary}`,
              boxShadow: "0 14px 30px rgba(30,30,30,0.07)",
              opacity: sC2,
              transform: `translateY(${(1 - sC2) * 16}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ flex: 1, paddingRight: 16 }}>
                <div
                  style={{
                    fontFamily: NIB1_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 800,
                    color: NIB1_COLORS.secondary,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  2. Teori Gerak Panas
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: NIB1_FONTS.serif,
                    fontSize: 32,
                    fontWeight: 700,
                    color: NIB1_COLORS.text,
                  }}
                >
                  John Tyndall &amp; James Clerk Maxwell
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: NIB1_FONTS.sans,
                    fontSize: 22,
                    fontStyle: "italic",
                    color: NIB1_COLORS.muted,
                  }}
                >
                  Heat as a Mode of Motion &bull; Theory of Heat
                </div>
              </div>

              {/* Partikel bergetar */}
              <svg width={120} height={80} viewBox="0 0 120 80">
                {[
                  [30, 26],
                  [72, 22],
                  [50, 54],
                  [92, 52],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx + vib(idx)}
                    cy={cy + vib(idx + 2) * 0.6}
                    r={10}
                    fill={idx % 2 === 0 ? NIB1_COLORS.accent : NIB1_COLORS.secondary}
                  />
                ))}
              </svg>
            </div>

            {showC2Detail && (
              <div
                style={{
                  marginTop: 18,
                  padding: "16px 20px",
                  borderRadius: 14,
                  backgroundColor: "#EEF3F7",
                  borderLeft: `6px solid ${NIB1_COLORS.secondary}`,
                  fontFamily: NIB1_FONTS.sans,
                  fontSize: NIB1_FONT_SIZES.body - 2,
                  fontWeight: 600,
                  color: NIB1_COLORS.text,
                  opacity: sC2Detail,
                }}
              >
                Gerak Partikel Kecil Penyusun Benda → Energi Panas
              </div>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

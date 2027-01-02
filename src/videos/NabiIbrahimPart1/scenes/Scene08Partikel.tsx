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
 * - Posisi vertikal kartu kitab Al-Hushun Al-Hamidiyah DIKUNCI sejak frame awal (position: absolute)
 *   sehingga tidak pernah meloncat turun saat dua kotak Gerak Partikel muncul di atasnya.
 * - Padding putih atas-bawah ditambah rapi agar huruf Arab tidak terpotong di tepi kotak.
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
    frame: Math.max(0, Math.round((absSec - 132.94) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sBranch2 = spring({
    frame: Math.max(0, Math.round((absSec - 137.04) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });
  const sQuestion = spring({
    frame: Math.max(0, Math.round((absSec - 141.54) * fps)),
    fps,
    config: NIB1_MOTION.springSnappy,
  });

  const showB1 = absSec >= 132.94;
  const showB2 = absSec >= 137.04;
  const showQ = absSec >= 141.54;

  const scanW = 884;
  const scanH = Math.round(scanW / NIB1_KITAB_ASSETS.partikelAspect);

  return (
    <AbsoluteFill>
      <EditorialBackground />
      <FullScreenHeader
        sceneNumber={NIB1_SCENES.partikel.number}
        sceneLabel={NIB1_SCENES.partikel.label}
        tone="light"
      />

      {/* 1. Root Node Tasyjir — dikunci di atas */}
      <div
        style={{
          position: "absolute",
          top: NIB1_SAFE_ZONE.top + 22,
          left: 70,
          right: 70,
          padding: "22px 28px",
          borderRadius: 20,
          backgroundColor: NIB1_COLORS.secondary,
          color: "#FFFDF8",
          textAlign: "center",
          boxShadow: "0 12px 28px rgba(74,93,110,0.2)",
          opacity: sRoot,
          transform: `translateY(${(1 - sRoot) * 10}px)`,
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

      {/* 2. Slot dua cabang berlawanan — tinggi ruang dipesan sejak awal */}
      <div
        style={{
          position: "absolute",
          top: 332,
          left: 70,
          right: 70,
          height: 224,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 4,
            height: 26,
            backgroundColor: NIB1_COLORS.accent,
            opacity: showB1 ? sBranch1 : 0,
          }}
        />
        <div style={{ width: "100%", display: "flex", gap: 20 }}>
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "#FDF3EC",
              border: `2.5px solid ${NIB1_COLORS.accent}`,
              opacity: showB1 ? sBranch1 : 0,
              transform: `translateY(${showB1 ? (1 - sBranch1) * 14 : 14}px)`,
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

          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "#EDF6FC",
              border: "2.5px solid #2C7DA0",
              opacity: showB2 ? sBranch2 : 0,
              transform: `translateY(${showB2 ? (1 - sBranch2) * 14 : 14}px)`,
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
        </div>
      </div>

      {/* 3. Kartu Scan Kitab Hal. 75 — posisi vertikal DIKUNCI sejak frame 0 (top: 590) */}
      <div
        style={{
          position: "absolute",
          top: 590,
          left: 70,
          right: 70,
          padding: "24px 20px 26px",
          borderRadius: 22,
          backgroundColor: NIB1_COLORS.surface,
          border: `2px solid ${NIB1_COLORS.gold}`,
          boxShadow: "0 14px 32px rgba(30,30,30,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          opacity: sRoot,
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 25,
            fontWeight: 700,
            color: NIB1_COLORS.secondary,
          }}
        >
          Al-Hushun Al-Hamidiyah &bull; Hlm. 75
        </div>

        {/* Wadah putih ber-padding lega agar huruf Arab atas/bawah tidak pernah terpotong */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            padding: "24px 18px",
            borderRadius: 12,
            boxShadow: "0 2px 10px rgba(30,22,14,0.06)",
          }}
        >
          <div style={{ position: "relative", width: scanW, height: scanH }}>
            <Img
              src={staticFile(NIB1_KITAB_ASSETS.partikelIbarot)}
              style={{ width: scanW, height: scanH, display: "block" }}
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
      </div>

      {/* 4. Pertanyaan Kunci di bawah (posisi dikunci di top: 938) */}
      {showQ && (
        <div
          style={{
            position: "absolute",
            top: 938,
            left: 70,
            right: 70,
            padding: "22px 28px",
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
    </AbsoluteFill>
  );
};

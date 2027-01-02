import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HighlightRect, HUSHUN_V2_COLORS } from "../hushunV2Scenes";

export interface KitabCameraHighlightProps {
  image: string;
  /** Rasio lebar/tinggi asli potongan ibarot scan.cjs agar kotak stabilo 100% akurat */
  aspectRatio: number;
  highlights: HighlightRect[];
  absTimeSec: number;
  headerTitle?: string;
  coverImage?: string;
  footerBadge?: string;
  opacity?: number;
  /** Padding putih tambahan di luar gambar scan (tidak mengubah koordinat stabilo) */
  scanPaddingY?: number;
  scanPaddingX?: number;
}

const toFrame = (sec: number, fps: number) => Math.round(sec * fps);

/**
 * <KitabCameraHighlight /> — Profil Besar Full-Width Mobile (968px) + Animasi Sampul V2:
 * - frame 0–14: sampul tampil besar di tengah (440×630, top: 620, border emas #D4B475)
 * - frame 14–32: jeda singkat
 * - frame 32–56: sampul meluncur & mengecil ke kiri atas { left: 68, top: 472, width: 168, height: 246 }
 * - frame 48–66: bingkai ganda krem, nama kitab, scan ibarot FULL-WIDTH 968px, stabilo #FFDC36 RTL, & kapsul bawah muncul
 */
export const KitabCameraHighlight: React.FC<KitabCameraHighlightProps> = ({
  image,
  aspectRatio,
  highlights,
  absTimeSec,
  headerTitle,
  coverImage,
  footerBadge,
  opacity = 1,
  scanPaddingY = 0,
  scanPaddingX = 0,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absFrame = toFrame(absTimeSec, fps);

  const hasCoverGlide = Boolean(coverImage);

  // Transisi sampul besar tengah -> pojok kiri atas bingkai ganda
  const coverEnter = hasCoverGlide
    ? interpolate(localFrame, [0, 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const coverGlide = hasCoverGlide
    ? interpolate(localFrame, [32, 56], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      })
    : 1;

  const coverW = interpolate(coverGlide, [0, 1], [440, 168]);
  const coverH = interpolate(coverGlide, [0, 1], [630, 246]);
  const coverLeft = interpolate(coverGlide, [0, 1], [(1080 - 440) / 2, 68]);
  const coverTop = interpolate(coverGlide, [0, 1], [620, 472]);
  const coverScale = interpolate(coverEnter, [0, 1], [0.86, 1.0]);
  const coverRadius = interpolate(coverGlide, [0, 1], [18, 12]);

  const ibarotReveal = hasCoverGlide
    ? interpolate(localFrame, [48, 66], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const ibarotLiftY = interpolate(ibarotReveal, [0, 1], [28, 0]);
  const ibarotScale = interpolate(ibarotReveal, [0, 1], [0.96, 1.0]);

  // Hitung dimensi eksak scan ibarot agar SELALU full-width 968px bila muat,
  // atau fit rapi di dalam slot tinggi maksimum 470px (untuk potongan 10 baris seperti Tahafut).
  const maxW = 968 - scanPaddingX * 2;
  const maxH = 472 - scanPaddingY * 2;
  let renderW = maxW;
  let renderH = Math.round(maxW / aspectRatio);
  if (renderH > maxH) {
    renderH = maxH;
    renderW = Math.round(maxH * aspectRatio);
  }
  const outerW = renderW + scanPaddingX * 2;
  const outerH = renderH + scanPaddingY * 2;
  const slotCenterY = 968;
  const scanLeft = Math.round((1080 - outerW) / 2);
  const scanTop = Math.round(slotCenterY - outerH / 2);

  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      {/* Bingkai ganda krem, nama kitab, scan ibarot full-width, stabilo #FFDC36 RTL & kapsul bawah */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: ibarotReveal,
          transform: `translateY(${ibarotLiftY}px) scale(${ibarotScale})`,
          transformOrigin: "center 960px",
        }}
      >
        {/* Bingkai ganda krem (paper: { left: 32, top: 580, width: 1016, height: 800 }) */}
        <div
          style={{
            position: "absolute",
            left: 32,
            top: 580,
            width: 1016,
            height: 800,
            backgroundColor: "#FFFDF8",
            borderRadius: 24,
            border: `2px solid ${HUSHUN_V2_COLORS.border}`,
            boxShadow:
              "0 28px 64px rgba(30, 22, 14, 0.2), 0 8px 20px rgba(30, 22, 14, 0.1)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 11,
              borderRadius: 16,
              border: "1.5px solid rgba(184, 93, 67, 0.28)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Nama kitab di samping kanan sampul */}
        {headerTitle && (
          <div
            style={{
              position: "absolute",
              left: hasCoverGlide ? 266 : 74,
              top: 616,
              right: 64,
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 33,
              fontWeight: 700,
              lineHeight: 1.24,
              color: HUSHUN_V2_COLORS.ink,
              zIndex: 5,
            }}
          >
            {headerTitle}
          </div>
        )}

        {/* Scan ibarot bersih (rasio 1:1 tepat dengan highlights scan.cjs) */}
        <div
          style={{
            position: "absolute",
            left: scanLeft,
            top: scanTop,
            width: outerW,
            height: outerH,
            padding: `${scanPaddingY}px ${scanPaddingX}px`,
            boxSizing: "border-box",
            backgroundColor: "#FFFFFF",
            borderRadius: 10,
            boxShadow: "0 2px 10px rgba(30, 22, 14, 0.08)",
            overflow: "hidden",
            zIndex: 3,
          }}
        >
          <div
            style={{
              position: "relative",
              width: renderW,
              height: renderH,
            }}
          >
            <Img
              src={staticFile(image)}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
              }}
            />
            {/* Satu lapisan stabilo #FFDC36 RTL tepat di atas scan */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                mixBlendMode: "multiply",
              }}
            >
            {highlights.map((hl, i) => {
              const startF = toFrame(hl.startSec, fps);
              const endF = toFrame(hl.endSec, fps);
              const p = interpolate(absFrame, [startF, endF], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              if (p <= 0.01) return null;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${hl.leftPct}%`,
                    top: `${hl.topPct}%`,
                    width: `${hl.widthPct}%`,
                    height: `${hl.heightPct}%`,
                    backgroundColor: HUSHUN_V2_COLORS.highlighter,
                    borderRadius: 4,
                    transformOrigin: "right center",
                    transform: `scaleX(${p})`,
                  }}
                />
              );
            })}
            </div>
          </div>
        </div>

        {/* Kapsul terjemahan bawah ({ left: 74, top: 1218, width: 932, height: 130 }) */}
        {footerBadge && (
          <div
            style={{
              position: "absolute",
              left: 74,
              top: 1218,
              width: 932,
              height: 130,
              backgroundColor: HUSHUN_V2_COLORS.paperBg,
              border: `1.5px solid ${HUSHUN_V2_COLORS.border}`,
              borderLeft: `6px solid ${HUSHUN_V2_COLORS.accent}`,
              borderRadius: 16,
              padding: "0 30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontStyle: "italic",
              fontSize: 27,
              lineHeight: 1.38,
              color: HUSHUN_V2_COLORS.ink,
              zIndex: 5,
            }}
          >
            {footerBadge}
          </div>
        )}
      </div>

      {/* Sampul kitab meluncur dari tengah (440×630) ke pojok kiri atas (168×246) */}
      {hasCoverGlide && coverImage && (
        <div
          style={{
            position: "absolute",
            left: coverLeft,
            top: coverTop,
            width: coverW,
            height: coverH,
            borderRadius: coverRadius,
            border: `3px solid ${HUSHUN_V2_COLORS.gold}`,
            overflow: "hidden",
            boxShadow:
              "0 22px 48px rgba(30, 22, 14, 0.28), 0 6px 16px rgba(30, 22, 14, 0.16)",
            backgroundColor: "#FFFDF8",
            opacity: coverEnter,
            transform: `scale(${coverScale})`,
            transformOrigin: "center center",
            zIndex: 10,
          }}
        >
          <Img
            src={staticFile(coverImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>
      )}
    </div>
  );
};

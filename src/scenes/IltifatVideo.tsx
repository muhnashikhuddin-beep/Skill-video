import React from "react";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ILTIFAT_COLORS,
  ILTIFAT_FOOTER,
  ILTIFAT_HEADER,
  ILTIFAT_PATTERNS,
  ILTIFAT_SCENE_1,
  ILTIFAT_SCENE_2,
  ILTIFAT_SCENE_3,
  ILTIFAT_SCENE_10,
  IltifatPattern,
  IltifatTiming,
} from "../config/iltifatData";
import defaultTimingJson from "../config/iltifatTiming.json";

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: SANS_FONT } = loadPlusJakartaSans("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const arabicStyle = (extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: AMIRI_FONT,
  direction: "rtl",
  unicodeBidi: "isolate",
  lineHeight: 1.9,
  margin: 0,
  ...extra,
});

const sansStyle = (extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: SANS_FONT,
  margin: 0,
  ...extra,
});

const FADE_FRAMES = 12;

/**
 * Pembungkus transisi lembut per adegan: fade 12 frame + pergeseran vertikal halus.
 */
const SceneShell: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const fadeOutStart = Math.max(FADE_FRAMES, durationInFrames - FADE_FRAMES);

  const opacityIn = interpolate(frame, [0, FADE_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacityOut = interpolate(
    frame,
    [fadeOutStart, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const yIn = interpolate(frame, [0, FADE_FRAMES + 4], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yOut = interpolate(frame, [fadeOutStart, durationInFrames], [0, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(opacityIn, opacityOut),
        transform: `translateY(${yIn + yOut}px)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "136px 76px 148px 76px",
        boxSizing: "border-box",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const BadgePill: React.FC<{
  children: React.ReactNode;
  variant?: "emerald" | "neutral";
}> = ({ children, variant = "emerald" }) => (
  <div
    style={sansStyle({
      display: "inline-flex",
      alignItems: "center",
      alignSelf: "flex-start",
      padding: "10px 22px",
      borderRadius: 999,
      backgroundColor:
        variant === "emerald"
          ? ILTIFAT_COLORS.emeraldSoft
          : ILTIFAT_COLORS.surface,
      border: `1.5px solid ${
        variant === "emerald"
          ? ILTIFAT_COLORS.emeraldBorder
          : ILTIFAT_COLORS.border
      }`,
      color:
        variant === "emerald"
          ? ILTIFAT_COLORS.emerald
          : ILTIFAT_COLORS.inkMuted,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
    })}
  >
    {children}
  </div>
);

/**
 * Adegan 1 — Pembuka / Hook
 */
const Scene1Hook: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shiftAt = Math.round(durationInFrames * 0.48);
  const shiftProgress = spring({
    frame: Math.max(0, frame - shiftAt),
    fps,
    config: { damping: 22, stiffness: 110, mass: 0.9 },
  });

  const isActive = frame >= shiftAt;
  const activeBg = isActive ? ILTIFAT_COLORS.emeraldSoft : ILTIFAT_COLORS.surface;
  const activeBorder = isActive
    ? ILTIFAT_COLORS.emeraldBorder
    : ILTIFAT_COLORS.border;
  const activeText = isActive ? ILTIFAT_COLORS.emerald : ILTIFAT_COLORS.ink;

  const captionOpacity = interpolate(
    frame,
    [shiftAt + 6, shiftAt + 24],
    [0.35, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <BadgePill>{ILTIFAT_SCENE_1.badge}</BadgePill>

        {/* Main Ayah Card */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.surface,
            border: `2px solid ${ILTIFAT_COLORS.border}`,
            borderRadius: 32,
            padding: "56px 52px",
            boxShadow: "0 12px 34px rgba(31, 36, 33, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: 36,
          }}
        >
          {/* Ayat 4 */}
          <div
            style={{
              textAlign: "center",
              padding: "16px 24px",
              borderRadius: 20,
              backgroundColor:
                shiftProgress > 0.1
                  ? ILTIFAT_COLORS.bg
                  : ILTIFAT_COLORS.surface,
              transition: "background-color 0.2s",
            }}
          >
            <p
              style={arabicStyle({
                fontSize: 78,
                fontWeight: 700,
                color: ILTIFAT_COLORS.ink,
                opacity: interpolate(shiftProgress, [0, 1], [1, 0.62]),
              })}
            >
              {ILTIFAT_SCENE_1.ayah1}
            </p>
          </div>

          <div
            style={{
              height: 2,
              backgroundColor: ILTIFAT_COLORS.border,
              width: "100%",
            }}
          />

          {/* Ayat 5 */}
          <div
            style={{
              textAlign: "center",
              padding: "22px 24px",
              borderRadius: 22,
              backgroundColor: activeBg,
              border: `2px solid ${activeBorder}`,
              transform: `scale(${interpolate(shiftProgress, [0, 1], [1, 1.03])})`,
            }}
          >
            <p
              style={arabicStyle({
                fontSize: 82,
                fontWeight: 700,
                color: activeText,
              })}
            >
              {ILTIFAT_SCENE_1.ayah2}
            </p>
          </div>
        </div>

        {/* Two transition pills with arrow */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          {/* From pill */}
          <div
            style={{
              flex: 1,
              backgroundColor: ILTIFAT_COLORS.amberSoft,
              border: `2px solid ${ILTIFAT_COLORS.amberBorder}`,
              borderRadius: 999,
              padding: "20px 26px",
              textAlign: "center",
              opacity: interpolate(shiftProgress, [0, 1], [1, 0.72]),
            }}
          >
            <span
              style={arabicStyle({
                fontSize: 38,
                fontWeight: 700,
                color: ILTIFAT_COLORS.amber,
                lineHeight: 1.5,
              })}
            >
              {ILTIFAT_SCENE_1.pillFromArabic}
            </span>
            <span
              style={sansStyle({
                fontSize: 28,
                fontWeight: 600,
                color: ILTIFAT_COLORS.amber,
                marginLeft: 12,
              })}
            >
              · {ILTIFAT_SCENE_1.pillFromLabel}
            </span>
          </div>

          <div
            style={sansStyle({
              fontSize: 42,
              fontWeight: 700,
              color: ILTIFAT_COLORS.emerald,
              flexShrink: 0,
            })}
          >
            →
          </div>

          {/* To pill */}
          <div
            style={{
              flex: 1,
              backgroundColor: activeBg,
              border: `2px solid ${activeBorder}`,
              borderRadius: 999,
              padding: "20px 26px",
              textAlign: "center",
              transform: `scale(${interpolate(shiftProgress, [0, 1], [0.98, 1.04])})`,
            }}
          >
            <span
              style={arabicStyle({
                fontSize: 38,
                fontWeight: 700,
                color: activeText,
                lineHeight: 1.5,
              })}
            >
              {ILTIFAT_SCENE_1.pillToArabic}
            </span>
            <span
              style={sansStyle({
                fontSize: 28,
                fontWeight: 600,
                color: activeText,
                marginLeft: 12,
              })}
            >
              · {ILTIFAT_SCENE_1.pillToLabel}
            </span>
          </div>
        </div>

        {/* Closing Caption */}
        <p
          style={sansStyle({
            fontSize: 34,
            fontWeight: 600,
            color: ILTIFAT_COLORS.ink,
            textAlign: "center",
            lineHeight: 1.5,
            opacity: captionOpacity,
            padding: "0 16px",
          })}
        >
          {ILTIFAT_SCENE_1.caption}
        </p>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 2 — Pengertian & Posisi Bab
 */
const Scene2Definition: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const diagramEnter = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 24, stiffness: 100 },
  });
  const umbrellaEnter = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 24, stiffness: 100 },
  });

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <BadgePill>{ILTIFAT_SCENE_2.badge}</BadgePill>

        {/* Definition Card */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.surface,
            border: `2px solid ${ILTIFAT_COLORS.border}`,
            borderRadius: 30,
            padding: "44px 48px",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(31, 36, 33, 0.04)",
          }}
        >
          <p
            style={arabicStyle({
              fontSize: 82,
              fontWeight: 700,
              color: ILTIFAT_COLORS.emerald,
              marginBottom: 10,
            })}
          >
            {ILTIFAT_SCENE_2.titleArabic}
          </p>
          <p
            style={sansStyle({
              fontSize: 32,
              fontWeight: 600,
              color: ILTIFAT_COLORS.ink,
              lineHeight: 1.45,
              marginBottom: 20,
            })}
          >
            {ILTIFAT_SCENE_2.meaning}
          </p>
          <div
            style={{
              height: 1.5,
              backgroundColor: ILTIFAT_COLORS.border,
              width: "70%",
              margin: "0 auto 20px auto",
            }}
          />
          <p
            style={arabicStyle({
              fontSize: 40,
              fontWeight: 400,
              color: ILTIFAT_COLORS.inkMuted,
            })}
          >
            {ILTIFAT_SCENE_2.referenceArabic}
          </p>
        </div>

        {/* SVG Triangle Diagram with 3 Node Cards */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 410,
            opacity: diagramEnter,
            transform: `translateY(${interpolate(diagramEnter, [0, 1], [16, 0])}px)`,
          }}
        >
          <svg
            viewBox="0 0 928 410"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            <polygon
              points="464,88 186,312 742,312"
              fill="none"
              stroke={ILTIFAT_COLORS.emerald}
              strokeWidth="3"
              strokeDasharray="12 10"
              opacity="0.55"
            />
            <circle cx="464" cy="88" r="7" fill={ILTIFAT_COLORS.emerald} />
            <circle cx="186" cy="312" r="7" fill={ILTIFAT_COLORS.emerald} />
            <circle cx="742" cy="312" r="7" fill={ILTIFAT_COLORS.emerald} />
          </svg>

          {/* Top Node: Takallum */}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: "50%",
              transform: "translateX(-50%)",
              width: 310,
              backgroundColor: ILTIFAT_COLORS.surface,
              border: `2px solid ${ILTIFAT_COLORS.emeraldBorder}`,
              borderRadius: 24,
              padding: "20px 24px",
              textAlign: "center",
              boxShadow: "0 8px 22px rgba(27, 94, 82, 0.06)",
            }}
          >
            <p
              style={arabicStyle({
                fontSize: 48,
                fontWeight: 700,
                color: ILTIFAT_COLORS.emerald,
                lineHeight: 1.55,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.top.arabic}
            </p>
            <p
              style={sansStyle({
                fontSize: 24,
                fontWeight: 600,
                color: ILTIFAT_COLORS.inkMuted,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.top.label}
            </p>
          </div>

          {/* Bottom-Left Node: Ghaibah */}
          <div
            style={{
              position: "absolute",
              bottom: 18,
              left: 24,
              width: 320,
              backgroundColor: ILTIFAT_COLORS.surface,
              border: `2px solid ${ILTIFAT_COLORS.border}`,
              borderRadius: 24,
              padding: "20px 24px",
              textAlign: "center",
              boxShadow: "0 8px 22px rgba(31, 36, 33, 0.04)",
            }}
          >
            <p
              style={arabicStyle({
                fontSize: 48,
                fontWeight: 700,
                color: ILTIFAT_COLORS.ink,
                lineHeight: 1.55,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.left.arabic}
            </p>
            <p
              style={sansStyle({
                fontSize: 24,
                fontWeight: 600,
                color: ILTIFAT_COLORS.inkMuted,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.left.label}
            </p>
          </div>

          {/* Bottom-Right Node: Khithab */}
          <div
            style={{
              position: "absolute",
              bottom: 18,
              right: 24,
              width: 320,
              backgroundColor: ILTIFAT_COLORS.surface,
              border: `2px solid ${ILTIFAT_COLORS.border}`,
              borderRadius: 24,
              padding: "20px 24px",
              textAlign: "center",
              boxShadow: "0 8px 22px rgba(31, 36, 33, 0.04)",
            }}
          >
            <p
              style={arabicStyle({
                fontSize: 48,
                fontWeight: 700,
                color: ILTIFAT_COLORS.ink,
                lineHeight: 1.55,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.right.arabic}
            </p>
            <p
              style={sansStyle({
                fontSize: 24,
                fontWeight: 600,
                color: ILTIFAT_COLORS.inkMuted,
              })}
            >
              {ILTIFAT_SCENE_2.nodes.right.label}
            </p>
          </div>
        </div>

        {/* Umbrella Theory Box */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.emeraldSoft,
            border: `2px solid ${ILTIFAT_COLORS.emeraldBorder}`,
            borderRadius: 26,
            padding: "32px 40px",
            textAlign: "center",
            opacity: umbrellaEnter,
            transform: `translateY(${interpolate(umbrellaEnter, [0, 1], [14, 0])}px)`,
          }}
        >
          <p
            style={sansStyle({
              fontSize: 20,
              fontWeight: 700,
              color: ILTIFAT_COLORS.emerald,
              letterSpacing: "0.09em",
              marginBottom: 8,
            })}
          >
            {ILTIFAT_SCENE_2.umbrellaLabel}
          </p>
          <p
            style={arabicStyle({
              fontSize: 54,
              fontWeight: 700,
              color: ILTIFAT_COLORS.emerald,
              lineHeight: 1.7,
              marginBottom: 8,
            })}
          >
            {ILTIFAT_SCENE_2.umbrellaArabic}
          </p>
          <p
            style={sansStyle({
              fontSize: 26,
              fontWeight: 500,
              color: ILTIFAT_COLORS.inkMuted,
            })}
          >
            {ILTIFAT_SCENE_2.umbrellaNote}
          </p>
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 3 — Tiga Syarat Sah
 */
const Scene3Conditions: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stagger = [
    Math.round(durationInFrames * 0.08),
    Math.round(durationInFrames * 0.34),
    Math.round(durationInFrames * 0.62),
  ];

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <BadgePill>{ILTIFAT_SCENE_3.badge}</BadgePill>
          <h2
            style={sansStyle({
              fontSize: 50,
              fontWeight: 700,
              color: ILTIFAT_COLORS.ink,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
            })}
          >
            {ILTIFAT_SCENE_3.title}
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {ILTIFAT_SCENE_3.items.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - stagger[idx]),
              fps,
              config: { damping: 22, stiffness: 105, mass: 0.9 },
            });
            return (
              <div
                key={item.number}
                style={{
                  backgroundColor: ILTIFAT_COLORS.surface,
                  border: `2px solid ${ILTIFAT_COLORS.border}`,
                  borderRadius: 28,
                  padding: "34px 40px",
                  boxShadow: "0 10px 28px rgba(31, 36, 33, 0.035)",
                  opacity: interpolate(p, [0, 1], [0.15, 1]),
                  transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
                  display: "flex",
                  gap: 28,
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={sansStyle({
                    width: 68,
                    height: 68,
                    borderRadius: 20,
                    backgroundColor: ILTIFAT_COLORS.emeraldSoft,
                    border: `1.5px solid ${ILTIFAT_COLORS.emeraldBorder}`,
                    color: ILTIFAT_COLORS.emerald,
                    fontSize: 28,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  })}
                >
                  {item.number}
                </div>

                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    minWidth: 0,
                  }}
                >
                  <p
                    style={sansStyle({
                      fontSize: 32,
                      fontWeight: 700,
                      color: ILTIFAT_COLORS.ink,
                      lineHeight: 1.25,
                    })}
                  >
                    {item.title}
                  </p>
                  <p
                    style={arabicStyle({
                      fontSize: idx === 2 ? 34 : 42,
                      fontWeight: 700,
                      color: ILTIFAT_COLORS.emerald,
                      lineHeight: 1.85,
                      textAlign: "right",
                    })}
                  >
                    {item.arabic}
                  </p>
                  <p
                    style={sansStyle({
                      fontSize: 26,
                      fontWeight: 500,
                      color: ILTIFAT_COLORS.inkMuted,
                      lineHeight: 1.45,
                    })}
                  >
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 4–9 — Enam Pola Peralihan
 */
const ScenePattern: React.FC<{
  pattern: IltifatPattern;
  durationInFrames: number;
}> = ({ pattern, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const highlightAt = Math.round(durationInFrames * 0.35);
  const highlightProgress = spring({
    frame: Math.max(0, frame - highlightAt),
    fps,
    config: { damping: 20, stiffness: 115, mass: 0.85 },
  });

  const isLongSyahid = pattern.syahid.length > 52;

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        {/* Top badge row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <BadgePill>{`POLA ${pattern.id} / 6 • ${pattern.direction}`}</BadgePill>
          <span
            style={sansStyle({
              fontSize: 24,
              fontWeight: 700,
              color: ILTIFAT_COLORS.inkMuted,
              textAlign: "right",
            })}
          >
            {pattern.source}
          </span>
        </div>

        {/* Central Syahid Card */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.surface,
            border: `2px solid ${ILTIFAT_COLORS.border}`,
            borderRadius: 34,
            padding: "62px 50px",
            boxShadow: "0 14px 36px rgba(31, 36, 33, 0.045)",
            textAlign: "center",
          }}
        >
          <p
            style={arabicStyle({
              fontSize: isLongSyahid ? 60 : 68,
              fontWeight: 700,
              color: ILTIFAT_COLORS.ink,
              lineHeight: 1.9,
            })}
          >
            {pattern.syahid}
          </p>
        </div>

        {/* Side-by-side comparison cards */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            gap: 18,
          }}
        >
          {/* Asal (Muqtadha al-Zhahir) */}
          <div
            style={{
              flex: 1,
              backgroundColor: ILTIFAT_COLORS.amberSoft,
              border: `2px solid ${ILTIFAT_COLORS.amberBorder}`,
              borderRadius: 26,
              padding: "30px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              opacity: interpolate(highlightProgress, [0, 1], [1, 0.85]),
            }}
          >
            <span
              style={sansStyle({
                fontSize: 18,
                fontWeight: 700,
                color: ILTIFAT_COLORS.amber,
                letterSpacing: "0.06em",
                textAlign: "center",
              })}
            >
              ASAL (MUQTADHA AL-ZHAHIR)
            </span>
            <p
              style={arabicStyle({
                fontSize: 52,
                fontWeight: 700,
                color: ILTIFAT_COLORS.amber,
                textDecoration: "line-through",
                textDecorationThickness: "2.5px",
                textDecorationColor: "rgba(154, 107, 38, 0.65)",
                lineHeight: 1.75,
              })}
            >
              {pattern.asal}
            </p>
          </div>

          {/* Arrow */}
          <div
            style={sansStyle({
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 700,
              color: ILTIFAT_COLORS.emerald,
              flexShrink: 0,
            })}
          >
            →
          </div>

          {/* Beralih ke (Iltifat) */}
          <div
            style={{
              flex: 1,
              backgroundColor:
                highlightProgress > 0.1
                  ? ILTIFAT_COLORS.emeraldSoft
                  : ILTIFAT_COLORS.surface,
              border: `2.5px solid ${
                highlightProgress > 0.1
                  ? ILTIFAT_COLORS.emerald
                  : ILTIFAT_COLORS.emeraldBorder
              }`,
              borderRadius: 26,
              padding: "30px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              transform: `scale(${interpolate(highlightProgress, [0, 1], [0.97, 1.03])})`,
              boxShadow:
                highlightProgress > 0.1
                  ? "0 14px 30px rgba(27, 94, 82, 0.12)"
                  : "none",
            }}
          >
            <span
              style={sansStyle({
                fontSize: 18,
                fontWeight: 700,
                color: ILTIFAT_COLORS.emerald,
                letterSpacing: "0.06em",
                textAlign: "center",
              })}
            >
              BERALIH KE (ILTIFAT)
            </span>
            <p
              style={arabicStyle({
                fontSize: 56,
                fontWeight: 700,
                color: ILTIFAT_COLORS.emerald,
                lineHeight: 1.75,
              })}
            >
              {pattern.beralih}
            </p>
          </div>
        </div>

        {/* Bottom Explanation */}
        <p
          style={sansStyle({
            fontSize: 33,
            fontWeight: 600,
            color: ILTIFAT_COLORS.ink,
            textAlign: "center",
            lineHeight: 1.48,
            padding: "0 18px",
          })}
        >
          {pattern.note}
        </p>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 10 — Faidah Balaghah & Penutup
 */
const Scene10Closing: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quoteAt = Math.round(durationInFrames * 0.62);
  const quoteProgress = spring({
    frame: Math.max(0, frame - quoteAt),
    fps,
    config: { damping: 24, stiffness: 95 },
  });

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        <BadgePill>{ILTIFAT_SCENE_10.badge}</BadgePill>

        {/* Solid Emerald Main Card */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.emerald,
            borderRadius: 34,
            padding: "54px 48px",
            textAlign: "center",
            boxShadow: "0 16px 40px rgba(27, 94, 82, 0.18)",
          }}
        >
          <p
            style={sansStyle({
              fontSize: 22,
              fontWeight: 700,
              color: "rgba(255, 255, 255, 0.8)",
              letterSpacing: "0.1em",
              marginBottom: 14,
            })}
          >
            {ILTIFAT_SCENE_10.mainLabel}
          </p>
          <p
            style={arabicStyle({
              fontSize: 60,
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 1.85,
              marginBottom: 20,
            })}
          >
            {ILTIFAT_SCENE_10.mainArabic}
          </p>
          <p
            style={sansStyle({
              fontSize: 30,
              fontWeight: 500,
              color: "rgba(255, 255, 255, 0.92)",
              lineHeight: 1.45,
            })}
          >
            {ILTIFAT_SCENE_10.mainNote}
          </p>
        </div>

        {/* Two Summary Cards */}
        <div style={{ display: "flex", gap: 24 }}>
          {[ILTIFAT_SCENE_10.leftCard, ILTIFAT_SCENE_10.rightCard].map(
            (card) => (
              <div
                key={card.source}
                style={{
                  flex: 1,
                  backgroundColor: ILTIFAT_COLORS.surface,
                  border: `2px solid ${ILTIFAT_COLORS.border}`,
                  borderRadius: 28,
                  padding: "36px 28px",
                  textAlign: "center",
                  boxShadow: "0 10px 26px rgba(31, 36, 33, 0.035)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <span
                  style={sansStyle({
                    fontSize: 20,
                    fontWeight: 700,
                    color: ILTIFAT_COLORS.inkMuted,
                    letterSpacing: "0.08em",
                  })}
                >
                  {card.source}
                </span>
                <p
                  style={arabicStyle({
                    fontSize: 60,
                    fontWeight: 700,
                    color: ILTIFAT_COLORS.emerald,
                    lineHeight: 1.7,
                  })}
                >
                  {card.arabic}
                </p>
                <p
                  style={sansStyle({
                    fontSize: 24,
                    fontWeight: 500,
                    color: ILTIFAT_COLORS.ink,
                    lineHeight: 1.45,
                  })}
                >
                  {card.note}
                </p>
              </div>
            )
          )}
        </div>

        {/* Closing Quote */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.surface,
            borderLeft: `6px solid ${ILTIFAT_COLORS.emerald}`,
            borderRadius: "8px 24px 24px 8px",
            padding: "32px 38px",
            opacity: quoteProgress,
            transform: `translateY(${interpolate(quoteProgress, [0, 1], [16, 0])}px)`,
            boxShadow: "0 8px 24px rgba(31, 36, 33, 0.035)",
          }}
        >
          <p
            style={sansStyle({
              fontSize: 30,
              fontWeight: 600,
              fontStyle: "italic",
              color: ILTIFAT_COLORS.ink,
              lineHeight: 1.55,
            })}
          >
            {ILTIFAT_SCENE_10.closingQuote}
          </p>
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * Bingkai Global: header tipis + footer dengan garis progres hijau halus.
 */
const GlobalChrome: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, totalFrames)));

  return (
    <>
      {/* Top Header */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 76,
          right: 76,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1.5px solid ${ILTIFAT_COLORS.border}`,
          paddingBottom: 18,
        }}
      >
        <span
          style={sansStyle({
            fontSize: 20,
            fontWeight: 700,
            color: ILTIFAT_COLORS.inkMuted,
            letterSpacing: "0.1em",
          })}
        >
          {ILTIFAT_HEADER.left}
        </span>
        <span
          style={sansStyle({
            fontSize: 20,
            fontWeight: 700,
            color: ILTIFAT_COLORS.emerald,
            letterSpacing: "0.1em",
          })}
        >
          {ILTIFAT_HEADER.right}
        </span>
      </div>

      {/* Bottom Footer + Progress Line */}
      <div
        style={{
          position: "absolute",
          bottom: 54,
          left: 76,
          right: 76,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            width: "100%",
            height: 4,
            borderRadius: 999,
            backgroundColor: ILTIFAT_COLORS.border,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: ILTIFAT_COLORS.emerald,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
          }}
        >
          <span
            style={sansStyle({
              fontSize: 19,
              fontWeight: 500,
              color: ILTIFAT_COLORS.inkMuted,
            })}
          >
            {ILTIFAT_FOOTER.left}
          </span>
          <span
            style={sansStyle({
              fontSize: 19,
              fontWeight: 700,
              color: ILTIFAT_COLORS.inkMuted,
              flexShrink: 0,
            })}
          >
            {ILTIFAT_FOOTER.right}
          </span>
        </div>
      </div>
    </>
  );
};

export const IltifatVideo: React.FC<Record<string, unknown>> = (props) => {
  const maybeTiming = props as Partial<IltifatTiming>;
  const timing: IltifatTiming =
    Array.isArray(maybeTiming.marks) && maybeTiming.marks.length >= 11
      ? (maybeTiming as IltifatTiming)
      : (defaultTimingJson as IltifatTiming);

  const marks = timing.marks;
  const totalFrames = Math.max(1, timing.totalFrames);

  const dur = (idx: number) => Math.max(1, marks[idx + 1] - marks[idx]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ILTIFAT_COLORS.bg,
        color: ILTIFAT_COLORS.ink,
        overflow: "hidden",
      }}
    >
      {timing.hasAudio && timing.audioPath ? (
        <Audio src={staticFile(timing.audioPath)} />
      ) : null}

      {/* Adegan 1 — Pembuka / Hook */}
      <Sequence name="1. Pembuka / Hook" from={marks[0]} durationInFrames={dur(0)}>
        <Scene1Hook durationInFrames={dur(0)} />
      </Sequence>

      {/* Adegan 2 — Pengertian & Posisi Bab */}
      <Sequence
        name="2. Pengertian & Posisi Bab"
        from={marks[1]}
        durationInFrames={dur(1)}
      >
        <Scene2Definition durationInFrames={dur(1)} />
      </Sequence>

      {/* Adegan 3 — Tiga Syarat Sah */}
      <Sequence
        name="3. Tiga Syarat Sah"
        from={marks[2]}
        durationInFrames={dur(2)}
      >
        <Scene3Conditions durationInFrames={dur(2)} />
      </Sequence>

      {/* Adegan 4–9 — Enam Pola Peralihan */}
      {ILTIFAT_PATTERNS.map((pattern, i) => {
        const sceneIdx = 3 + i;
        return (
          <Sequence
            key={pattern.id}
            name={`${sceneIdx + 1}. Pola ${pattern.id} (${pattern.source})`}
            from={marks[sceneIdx]}
            durationInFrames={dur(sceneIdx)}
          >
            <ScenePattern
              pattern={pattern}
              durationInFrames={dur(sceneIdx)}
            />
          </Sequence>
        );
      })}

      {/* Adegan 10 — Faidah & Penutup */}
      <Sequence
        name="10. Faidah & Penutup"
        from={marks[9]}
        durationInFrames={dur(9)}
      >
        <Scene10Closing durationInFrames={dur(9)} />
      </Sequence>

      <GlobalChrome totalFrames={totalFrames} />
    </AbsoluteFill>
  );
};

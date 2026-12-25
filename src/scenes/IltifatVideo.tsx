import React, { useId } from "react";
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

const FADE_FRAMES = 10;

/**
 * Konversi waktu absolut audio (detik) ke frame relatif di dalam <Sequence> adegan.
 */
const toLocalFrame = (absSec: number, sceneStartFrame: number, fps: number) =>
  Math.max(0, Math.round(absSec * fps - sceneStartFrame));

/**
 * Animasi kemunculan bertahap sesuai waktu suara (fade + geser vertikal halus).
 */
const Reveal: React.FC<{
  atFrame: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  yOffset?: number;
  scaleFrom?: number;
}> = ({ atFrame, children, style, yOffset = 18, scaleFrom = 0.985 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({
    frame: Math.max(0, frame - atFrame),
    fps,
    config: { damping: 22, stiffness: 120, mass: 0.85 },
  });

  const opacity = frame < atFrame ? 0 : interpolate(p, [0, 1], [0, 1]);
  const translateY = interpolate(p, [0, 1], [yOffset, 0]);
  const scale = interpolate(p, [0, 1], [scaleFrom, 1]);

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Latar tekstur kertas lucek (kusut, hangat, tidak terlalu bersih):
 * - Base perkamen tua #EAE0CC
 * - Lipatan/crumple dalam via feTurbulence + feDiffuseLighting
 * - Serat & bintik halus kertas (grain noise)
 * - Noda aging / tea-stain lembut
 * - Garis lipatan diagonal halus + vignette sepia
 */
const AgedPaperBackground: React.FC = () => {
  const rawId = useId().replace(/:/g, "");
  const crumpleId = `iltifat-crumple-${rawId}`;
  const grainId = `iltifat-grain-${rawId}`;
  const vignetteId = `iltifat-vignette-${rawId}`;
  const stainAId = `iltifat-stain-a-${rawId}`;
  const stainBId = `iltifat-stain-b-${rawId}`;
  const stainCId = `iltifat-stain-c-${rawId}`;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <defs>
        {/* Crumpled paper folds */}
        <filter
          id={crumpleId}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.0065 0.0085"
            numOctaves={5}
            seed={19}
            result="folds"
          />
          <feDiffuseLighting
            in="folds"
            lightingColor="#FFF8EA"
            surfaceScale={4.5}
            result="lit"
          >
            <feDistantLight azimuth={42} elevation={54} />
          </feDiffuseLighting>
        </filter>

        {/* Fine aged paper fiber grain */}
        <filter
          id={grainId}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves={3}
            seed={7}
            stitchTiles="stitch"
            result="grain"
          />
          <feColorMatrix type="saturate" values="0" in="grain" />
        </filter>

        {/* Organic tea-stain / aged patches */}
        <radialGradient id={stainAId} cx="18%" cy="14%" r="36%">
          <stop offset="0%" stopColor="rgba(138, 102, 58, 0.14)" />
          <stop offset="100%" stopColor="rgba(138, 102, 58, 0)" />
        </radialGradient>
        <radialGradient id={stainBId} cx="84%" cy="62%" r="42%">
          <stop offset="0%" stopColor="rgba(125, 92, 52, 0.13)" />
          <stop offset="100%" stopColor="rgba(125, 92, 52, 0)" />
        </radialGradient>
        <radialGradient id={stainCId} cx="28%" cy="88%" r="34%">
          <stop offset="0%" stopColor="rgba(148, 114, 68, 0.12)" />
          <stop offset="100%" stopColor="rgba(148, 114, 68, 0)" />
        </radialGradient>

        {/* Rich sepia edge vignette */}
        <radialGradient id={vignetteId} cx="50%" cy="48%" r="70%">
          <stop offset="0%" stopColor="rgba(90, 66, 38, 0)" />
          <stop offset="58%" stopColor="rgba(90, 66, 38, 0.04)" />
          <stop offset="100%" stopColor="rgba(82, 58, 32, 0.28)" />
        </radialGradient>
      </defs>

      {/* Base parchment */}
      <rect x={0} y={0} width={1080} height={1920} fill={ILTIFAT_COLORS.bg} />

      {/* Organic aging blotches */}
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainAId})`} />
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainBId})`} />
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${stainCId})`} />

      {/* Crumpled relief overlay */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        filter={`url(#${crumpleId})`}
        opacity={0.44}
        style={{ mixBlendMode: "multiply" }}
      />

      {/* Subtle diagonal fold creases (highlight + shadow pair) */}
      <g opacity={0.18}>
        <path
          d="M -40 420 L 1120 680"
          stroke="#6E563A"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M -40 424 L 1120 684"
          stroke="#FFF7E6"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M 1120 1120 L -40 1440"
          stroke="#6E563A"
          strokeWidth="2.2"
          fill="none"
        />
        <path
          d="M 1120 1124 L -40 1444"
          stroke="#FFF7E6"
          strokeWidth="1.8"
          fill="none"
        />
        <path
          d="M 280 -40 L 610 1960"
          stroke="#755C40"
          strokeWidth="1.8"
          opacity={0.55}
          fill="none"
        />
        <path
          d="M 284 -40 L 614 1960"
          stroke="#FFF7E6"
          strokeWidth="1.4"
          opacity={0.55}
          fill="none"
        />
      </g>

      {/* Fine fiber speckles / grain */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        filter={`url(#${grainId})`}
        opacity={0.085}
        style={{ mixBlendMode: "multiply" }}
      />

      {/* Warm edge vignette */}
      <rect
        x={0}
        y={0}
        width={1080}
        height={1920}
        fill={`url(#${vignetteId})`}
      />
    </svg>
  );
};

/**
 * Pembungkus transisi lembut per adegan: fade + pergeseran vertikal halus.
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
  const yOut = interpolate(frame, [fadeOutStart, durationInFrames], [0, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(opacityIn, opacityOut),
        transform: `translateY(${yOut}px)`,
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
 * Adegan 1 — Pembuka / Hook (0.00s – 21.75s)
 */
const Scene1Hook: React.FC<{
  sceneStartFrame: number;
  durationInFrames: number;
}> = ({ sceneStartFrame, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const at = (sec: number) => toLocalFrame(sec, sceneStartFrame, fps);

  const ayah1At = at(6.4);
  const ayah2At = at(11.75);
  const pillFromAt = at(6.6);
  const pillToAt = at(13.3);
  const captionAt = at(17.85);

  const shiftProgress = spring({
    frame: Math.max(0, frame - ayah2At),
    fps,
    config: { damping: 22, stiffness: 110, mass: 0.9 },
  });

  const isActive = frame >= ayah2At;
  const activeBg = isActive ? ILTIFAT_COLORS.emeraldSoft : ILTIFAT_COLORS.surface;
  const activeBorder = isActive
    ? ILTIFAT_COLORS.emeraldBorder
    : ILTIFAT_COLORS.border;
  const activeText = isActive ? ILTIFAT_COLORS.emerald : ILTIFAT_COLORS.ink;

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <Reveal atFrame={0}>
          <BadgePill>{ILTIFAT_SCENE_1.badge}</BadgePill>
        </Reveal>

        {/* Main Ayah Card */}
        <div
          style={{
            backgroundColor: ILTIFAT_COLORS.surface,
            border: `2px solid ${ILTIFAT_COLORS.border}`,
            borderRadius: 32,
            padding: "56px 52px",
            boxShadow: "0 14px 36px rgba(64, 48, 28, 0.08)",
            display: "flex",
            flexDirection: "column",
            gap: 36,
          }}
        >
          {/* Ayat 4 — muncul saat "kata ganti Dia" */}
          <Reveal atFrame={ayah1At}>
            <div
              style={{
                textAlign: "center",
                padding: "16px 24px",
                borderRadius: 20,
                backgroundColor:
                  shiftProgress > 0.1
                    ? "rgba(234, 224, 204, 0.55)"
                    : "transparent",
              }}
            >
              <p
                style={arabicStyle({
                  fontSize: 78,
                  fontWeight: 700,
                  color: ILTIFAT_COLORS.ink,
                  opacity: interpolate(shiftProgress, [0, 1], [1, 0.6]),
                })}
              >
                {ILTIFAT_SCENE_1.ayah1}
              </p>
            </div>
          </Reveal>

          <Reveal atFrame={ayah2At}>
            <div
              style={{
                height: 2,
                backgroundColor: ILTIFAT_COLORS.border,
                width: "100%",
                marginBottom: 32,
              }}
            />

            {/* Ayat 5 — muncul tepat saat "iyyaaka na'budu" */}
            <div
              style={{
                textAlign: "center",
                padding: "22px 24px",
                borderRadius: 22,
                backgroundColor: activeBg,
                border: `2px solid ${activeBorder}`,
                transform: `scale(${interpolate(shiftProgress, [0, 1], [0.98, 1.03])})`,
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
          </Reveal>
        </div>

        {/* Two transition pills with arrow — reveal sesuai ucapan */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <Reveal atFrame={pillFromAt} style={{ flex: 1 }}>
            <div
              style={{
                backgroundColor: ILTIFAT_COLORS.amberSoft,
                border: `2px solid ${ILTIFAT_COLORS.amberBorder}`,
                borderRadius: 999,
                padding: "20px 26px",
                textAlign: "center",
                opacity: interpolate(shiftProgress, [0, 1], [1, 0.75]),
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
          </Reveal>

          <Reveal atFrame={ayah2At}>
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
          </Reveal>

          <Reveal atFrame={pillToAt} style={{ flex: 1 }}>
            <div
              style={{
                backgroundColor: ILTIFAT_COLORS.emeraldSoft,
                border: `2px solid ${ILTIFAT_COLORS.emeraldBorder}`,
                borderRadius: 999,
                padding: "20px 26px",
                textAlign: "center",
              }}
            >
              <span
                style={arabicStyle({
                  fontSize: 38,
                  fontWeight: 700,
                  color: ILTIFAT_COLORS.emerald,
                  lineHeight: 1.5,
                })}
              >
                {ILTIFAT_SCENE_1.pillToArabic}
              </span>
              <span
                style={sansStyle({
                  fontSize: 28,
                  fontWeight: 600,
                  color: ILTIFAT_COLORS.emerald,
                  marginLeft: 12,
                })}
              >
                · {ILTIFAT_SCENE_1.pillToLabel}
              </span>
            </div>
          </Reveal>
        </div>

        {/* Closing Caption */}
        <Reveal atFrame={captionAt}>
          <p
            style={sansStyle({
              fontSize: 34,
              fontWeight: 600,
              color: ILTIFAT_COLORS.ink,
              textAlign: "center",
              lineHeight: 1.5,
              padding: "0 16px",
            })}
          >
            {ILTIFAT_SCENE_1.caption}
          </p>
        </Reveal>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 2 — Pengertian & Posisi Bab (21.75s – 57.53s)
 */
const Scene2Definition: React.FC<{
  sceneStartFrame: number;
  durationInFrames: number;
}> = ({ sceneStartFrame, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const at = (sec: number) => toLocalFrame(sec, sceneStartFrame, fps);

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <Reveal atFrame={0}>
          <BadgePill>{ILTIFAT_SCENE_2.badge}</BadgePill>
        </Reveal>

        {/* Definition Card */}
        <Reveal atFrame={at(21.9)}>
          <div
            style={{
              backgroundColor: ILTIFAT_COLORS.surface,
              border: `2px solid ${ILTIFAT_COLORS.border}`,
              borderRadius: 30,
              padding: "44px 48px",
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(64, 48, 28, 0.08)",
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
            <Reveal atFrame={at(23.5)}>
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
            </Reveal>
            <Reveal atFrame={at(27.8)}>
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
            </Reveal>
          </div>
        </Reveal>

        {/* SVG Triangle Diagram with 3 Node Cards revealed one by one */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 410,
          }}
        >
          <Reveal
            atFrame={at(36.7)}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <svg
              viewBox="0 0 928 410"
              style={{
                width: "100%",
                height: "100%",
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
          </Reveal>

          {/* Top Node: Takallum — 36.75s */}
          <Reveal
            atFrame={at(36.75)}
            style={{
              position: "absolute",
              top: 12,
              left: "50%",
              marginLeft: -155,
              width: 310,
            }}
          >
            <div
              style={{
                backgroundColor: ILTIFAT_COLORS.surface,
                border: `2px solid ${ILTIFAT_COLORS.emeraldBorder}`,
                borderRadius: 24,
                padding: "20px 24px",
                textAlign: "center",
                boxShadow: "0 10px 24px rgba(24, 85, 73, 0.08)",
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
          </Reveal>

          {/* Bottom-Left Node: Ghaibah — 41.05s */}
          <Reveal
            atFrame={at(41.05)}
            style={{
              position: "absolute",
              bottom: 18,
              left: 24,
              width: 320,
            }}
          >
            <div
              style={{
                backgroundColor: ILTIFAT_COLORS.surface,
                border: `2px solid ${ILTIFAT_COLORS.border}`,
                borderRadius: 24,
                padding: "20px 24px",
                textAlign: "center",
                boxShadow: "0 10px 24px rgba(64, 48, 28, 0.07)",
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
          </Reveal>

          {/* Bottom-Right Node: Khithab — 38.60s */}
          <Reveal
            atFrame={at(38.6)}
            style={{
              position: "absolute",
              bottom: 18,
              right: 24,
              width: 320,
            }}
          >
            <div
              style={{
                backgroundColor: ILTIFAT_COLORS.surface,
                border: `2px solid ${ILTIFAT_COLORS.border}`,
                borderRadius: 24,
                padding: "20px 24px",
                textAlign: "center",
                boxShadow: "0 10px 24px rgba(64, 48, 28, 0.07)",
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
          </Reveal>
        </div>

        {/* Umbrella Theory Box — 46.00s / 50.55s / 53.80s */}
        <Reveal atFrame={at(46.0)}>
          <div
            style={{
              backgroundColor: ILTIFAT_COLORS.emeraldSoft,
              border: `2px solid ${ILTIFAT_COLORS.emeraldBorder}`,
              borderRadius: 26,
              padding: "32px 40px",
              textAlign: "center",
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
            <Reveal atFrame={at(50.55)}>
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
            </Reveal>
            <Reveal atFrame={at(53.8)}>
              <p
                style={sansStyle({
                  fontSize: 26,
                  fontWeight: 500,
                  color: ILTIFAT_COLORS.inkMuted,
                })}
              >
                {ILTIFAT_SCENE_2.umbrellaNote}
              </p>
            </Reveal>
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 3 — Tiga Syarat Sah (57.53s – 100.83s)
 */
const Scene3Conditions: React.FC<{
  sceneStartFrame: number;
  durationInFrames: number;
}> = ({ sceneStartFrame, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const at = (sec: number) => toLocalFrame(sec, sceneStartFrame, fps);

  const itemCues = [
    { card: at(62.8), arabic: at(63.4), desc: at(64.7) },
    { card: at(67.6), arabic: at(76.1), desc: at(71.5) },
    { card: at(83.0), arabic: at(86.85), desc: at(92.1) },
  ];

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Reveal atFrame={0}>
            <BadgePill>{ILTIFAT_SCENE_3.badge}</BadgePill>
          </Reveal>
          <Reveal atFrame={at(57.68)}>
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
          </Reveal>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {ILTIFAT_SCENE_3.items.map((item, idx) => (
            <Reveal key={item.number} atFrame={itemCues[idx].card}>
              <div
                style={{
                  backgroundColor: ILTIFAT_COLORS.surface,
                  border: `2px solid ${ILTIFAT_COLORS.border}`,
                  borderRadius: 28,
                  padding: "34px 40px",
                  boxShadow: "0 12px 28px rgba(64, 48, 28, 0.07)",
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
                  <Reveal atFrame={itemCues[idx].arabic} yOffset={10}>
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
                  </Reveal>
                  <Reveal atFrame={itemCues[idx].desc} yOffset={10}>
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
                  </Reveal>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

interface PatternCue {
  badge: number;
  source: number;
  syahid: number;
  asal: number;
  beralih: number;
  note: number;
}

const PATTERN_CUES_SEC: PatternCue[] = [
  // Pola 1 (100.83s – 119.67s) — intro sentence at 100.98s, "Pertama..." at 105.44s
  { badge: 105.29, source: 107.8, syahid: 109.5, asal: 114.1, beralih: 117.0, note: 117.4 },
  // Pola 2 (119.67s – 134.25s)
  { badge: 119.67, source: 122.2, syahid: 125.05, asal: 130.05, beralih: 132.15, note: 132.45 },
  // Pola 3 (134.25s – 146.49s) — FIXED: was 132.13s!
  { badge: 134.25, source: 136.45, syahid: 138.3, asal: 142.5, beralih: 144.5, note: 144.8 },
  // Pola 4 (146.49s – 158.11s)
  { badge: 146.49, source: 148.75, syahid: 150.9, asal: 154.55, beralih: 156.65, note: 156.85 },
  // Pola 5 (158.11s – 170.11s)
  { badge: 158.11, source: 160.45, syahid: 161.9, asal: 166.55, beralih: 168.35, note: 168.55 },
  // Pola 6 (170.11s – 181.67s)
  { badge: 170.11, source: 173.25, syahid: 175.85, asal: 178.85, beralih: 180.0, note: 180.25 },
];

/**
 * Adegan 4–9 — Enam Pola Peralihan (setiap elemen muncul tepat saat diucapkan)
 */
const ScenePattern: React.FC<{
  pattern: IltifatPattern;
  cue: PatternCue;
  sceneStartFrame: number;
  durationInFrames: number;
}> = ({ pattern, cue, sceneStartFrame, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const at = (sec: number) => toLocalFrame(sec, sceneStartFrame, fps);

  const badgeAt = pattern.id === 1 ? 0 : at(cue.badge);
  const sourceAt = at(cue.source);
  const syahidAt = at(cue.syahid);
  const asalAt = at(cue.asal);
  const beralihAt = at(cue.beralih);
  const noteAt = at(cue.note);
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
          <Reveal atFrame={badgeAt}>
            <BadgePill>{`POLA ${pattern.id} / 6 • ${pattern.direction}`}</BadgePill>
          </Reveal>
          <Reveal atFrame={sourceAt}>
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
          </Reveal>
        </div>

        {/* Central Syahid Card — muncul saat ayat/syair dibacakan */}
        <Reveal atFrame={syahidAt}>
          <div
            style={{
              backgroundColor: ILTIFAT_COLORS.surface,
              border: `2px solid ${ILTIFAT_COLORS.border}`,
              borderRadius: 34,
              padding: "62px 50px",
              boxShadow: "0 14px 36px rgba(64, 48, 28, 0.08)",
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
        </Reveal>

        {/* Side-by-side comparison cards — ASAL lalu BERALIH KE sesuai suara */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            gap: 18,
          }}
        >
          <Reveal atFrame={asalAt} style={{ flex: 1, display: "flex" }}>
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
                  textDecorationColor: "rgba(138, 91, 30, 0.65)",
                  lineHeight: 1.75,
                })}
              >
                {pattern.asal}
              </p>
            </div>
          </Reveal>

          <Reveal
            atFrame={beralihAt}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={sansStyle({
                fontSize: 44,
                fontWeight: 700,
                color: ILTIFAT_COLORS.emerald,
                flexShrink: 0,
              })}
            >
              →
            </div>
          </Reveal>

          <Reveal
            atFrame={beralihAt}
            style={{ flex: 1, display: "flex" }}
            scaleFrom={0.94}
          >
            <div
              style={{
                flex: 1,
                backgroundColor: ILTIFAT_COLORS.emeraldSoft,
                border: `2.5px solid ${ILTIFAT_COLORS.emerald}`,
                borderRadius: 26,
                padding: "30px 26px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                boxShadow: "0 14px 30px rgba(24, 85, 73, 0.14)",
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
          </Reveal>
        </div>

        {/* Bottom Explanation */}
        <Reveal atFrame={noteAt}>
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
        </Reveal>
      </div>
    </SceneShell>
  );
};

/**
 * Adegan 10 — Faidah Balaghah & Penutup (181.67s – 229.75s)
 */
const Scene10Closing: React.FC<{
  sceneStartFrame: number;
  durationInFrames: number;
}> = ({ sceneStartFrame, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const at = (sec: number) => toLocalFrame(sec, sceneStartFrame, fps);

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        <Reveal atFrame={0}>
          <BadgePill>{ILTIFAT_SCENE_10.badge}</BadgePill>
        </Reveal>

        {/* Solid Emerald Main Card */}
        <Reveal atFrame={at(184.5)}>
          <div
            style={{
              backgroundColor: ILTIFAT_COLORS.emerald,
              borderRadius: 34,
              padding: "54px 48px",
              textAlign: "center",
              boxShadow: "0 16px 40px rgba(24, 85, 73, 0.2)",
            }}
          >
            <p
              style={sansStyle({
                fontSize: 22,
                fontWeight: 700,
                color: "rgba(255, 255, 255, 0.82)",
                letterSpacing: "0.1em",
                marginBottom: 14,
              })}
            >
              {ILTIFAT_SCENE_10.mainLabel}
            </p>
            <Reveal atFrame={at(188.95)} yOffset={10}>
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
            </Reveal>
            <Reveal atFrame={at(185.55)} yOffset={10}>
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
            </Reveal>
          </div>
        </Reveal>

        {/* Two Summary Cards — masing-masing muncul sesuai suara */}
        <div style={{ display: "flex", gap: 24 }}>
          <Reveal atFrame={at(198.35)} style={{ flex: 1, display: "flex" }}>
            <div
              style={{
                flex: 1,
                backgroundColor: ILTIFAT_COLORS.surface,
                border: `2px solid ${ILTIFAT_COLORS.border}`,
                borderRadius: 28,
                padding: "36px 28px",
                textAlign: "center",
                boxShadow: "0 12px 28px rgba(64, 48, 28, 0.07)",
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
                {ILTIFAT_SCENE_10.leftCard.source}
              </span>
              <Reveal atFrame={at(203.9)} yOffset={10}>
                <p
                  style={arabicStyle({
                    fontSize: 60,
                    fontWeight: 700,
                    color: ILTIFAT_COLORS.emerald,
                    lineHeight: 1.7,
                  })}
                >
                  {ILTIFAT_SCENE_10.leftCard.arabic}
                </p>
              </Reveal>
              <Reveal atFrame={at(205.9)} yOffset={8}>
                <p
                  style={sansStyle({
                    fontSize: 24,
                    fontWeight: 500,
                    color: ILTIFAT_COLORS.ink,
                    lineHeight: 1.45,
                  })}
                >
                  {ILTIFAT_SCENE_10.leftCard.note}
                </p>
              </Reveal>
            </div>
          </Reveal>

          <Reveal atFrame={at(207.8)} style={{ flex: 1, display: "flex" }}>
            <div
              style={{
                flex: 1,
                backgroundColor: ILTIFAT_COLORS.surface,
                border: `2px solid ${ILTIFAT_COLORS.border}`,
                borderRadius: 28,
                padding: "36px 28px",
                textAlign: "center",
                boxShadow: "0 12px 28px rgba(64, 48, 28, 0.07)",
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
                {ILTIFAT_SCENE_10.rightCard.source}
              </span>
              <Reveal atFrame={at(210.0)} yOffset={10}>
                <p
                  style={arabicStyle({
                    fontSize: 60,
                    fontWeight: 700,
                    color: ILTIFAT_COLORS.emerald,
                    lineHeight: 1.7,
                  })}
                >
                  {ILTIFAT_SCENE_10.rightCard.arabic}
                </p>
              </Reveal>
              <Reveal atFrame={at(211.8)} yOffset={8}>
                <p
                  style={sansStyle({
                    fontSize: 24,
                    fontWeight: 500,
                    color: ILTIFAT_COLORS.ink,
                    lineHeight: 1.45,
                  })}
                >
                  {ILTIFAT_SCENE_10.rightCard.note}
                </p>
              </Reveal>
            </div>
          </Reveal>
        </div>

        {/* Closing Quote — muncul saat "Jadi, lain kali saat membaca Al-Quran..." */}
        <Reveal atFrame={at(219.2)}>
          <div
            style={{
              backgroundColor: ILTIFAT_COLORS.surface,
              borderLeft: `6px solid ${ILTIFAT_COLORS.emerald}`,
              borderRadius: "8px 24px 24px 8px",
              padding: "32px 38px",
              boxShadow: "0 10px 26px rgba(64, 48, 28, 0.07)",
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
        </Reveal>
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
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 76,
          right: 76,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1.5px solid ${ILTIFAT_COLORS.borderStrong}`,
          paddingBottom: 18,
          zIndex: 5,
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

      <div
        style={{
          position: "absolute",
          bottom: 54,
          left: 76,
          right: 76,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: "100%",
            height: 4,
            borderRadius: 999,
            backgroundColor: ILTIFAT_COLORS.borderStrong,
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
      <AgedPaperBackground />

      {timing.hasAudio && timing.audioPath ? (
        <Audio src={staticFile(timing.audioPath)} />
      ) : null}

      {/* Adegan 1 — Pembuka / Hook */}
      <Sequence name="1. Pembuka / Hook" from={marks[0]} durationInFrames={dur(0)}>
        <Scene1Hook sceneStartFrame={marks[0]} durationInFrames={dur(0)} />
      </Sequence>

      {/* Adegan 2 — Pengertian & Posisi Bab */}
      <Sequence
        name="2. Pengertian & Posisi Bab"
        from={marks[1]}
        durationInFrames={dur(1)}
      >
        <Scene2Definition sceneStartFrame={marks[1]} durationInFrames={dur(1)} />
      </Sequence>

      {/* Adegan 3 — Tiga Syarat Sah */}
      <Sequence
        name="3. Tiga Syarat Sah"
        from={marks[2]}
        durationInFrames={dur(2)}
      >
        <Scene3Conditions sceneStartFrame={marks[2]} durationInFrames={dur(2)} />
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
              cue={PATTERN_CUES_SEC[i]}
              sceneStartFrame={marks[sceneIdx]}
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
        <Scene10Closing sceneStartFrame={marks[9]} durationInFrames={dur(9)} />
      </Sequence>

      <GlobalChrome totalFrames={totalFrames} />
    </AbsoluteFill>
  );
};

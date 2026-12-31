import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { MasjidNabawiBg } from "../components/EditorialProps";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

const DUST_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  baseX: 350 + (i % 6) * 28,
  baseY: 255 + Math.floor(i / 6) * 18,
  driftX: 32 + (i % 5) * 24,
  driftY: -55 - (i % 4) * 34,
  r: 3 + (i % 3) * 1.6,
  delay: i * 3,
}));

/**
 * Scene 02 — Masjid Nabawi & Usapan Debu (7.25 -> 17.50s, 307 frames).
 * Adab visual: tidak menggambarkan sosok Rasulullah ﷺ; kehadiran beliau
 * diwakili oleh cahaya emas hangat dan hembusan lembut yang mengangkat debu
 * dari kepala Ammar tepat pada kata "mengusap debu" (~11.20s = local frame 118).
 */
export const Scene02Masjid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  // Local frame ~118 = 11.20s ("Rasulullah mengusap debu")
  const dustLift = interpolate(frame, [115, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });

  const dustOnTurban = interpolate(frame, [115, 210], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const beamGlow = interpolate(frame, [95, 165], [0.28, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgeSpring = spring({
    frame: frame - 190, // "lalu bersabda" (~13.85s -> local ~198)
    fps,
    config: AP6_MOTION.springCalm,
  });

  const blink = (frame >= 56 && frame <= 60) || (frame >= 175 && frame <= 179) ? 1 : 0;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.masjid.number}
      sceneLabel={AP6_SCENES.masjid.label}
      sceneStartFrame={AP6_SCENES.masjid.from}
      sceneDurationInFrames={AP6_SCENES.masjid.durationInFrames}
      align="space-between"
    >
      {/* Judul adegan */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: headerSpring,
          transform: `translateY(${(1 - headerSpring) * 16}px)`,
        }}
      >
        <span
          style={{
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.kicker,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: AP6_COLORS.highlightText,
          }}
        >
          Madinah Al-Munawwarah · Tahun 1 H
        </span>
        <h2
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.serif,
            fontSize: AP6_FONT_SIZES.title,
            fontWeight: 700,
            lineHeight: 1.15,
            color: AP6_COLORS.text,
          }}
        >
          Pembangunan <span style={{ color: AP6_COLORS.accent }}>Masjid Nabawi</span>
        </h2>
      </div>

      {/* Panggung ilustrasi Masjid Nabawi + Ammar berlutut tenang */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 580,
          borderRadius: 20,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          backgroundColor: AP6_COLORS.skyWarm,
          marginTop: 20,
        }}
      >
        <MasjidNabawiBg sunbeamOpacity={beamGlow} width={920} height={580} />

        {/* Ammar berlutut tenang menghadap kanan ke arah cahaya */}
        <div
          style={{
            position: "absolute",
            left: 250,
            bottom: 30,
          }}
        >
          <Companion2D
            role="ammar"
            pose="kneel-calm"
            cycleRad={frame * 0.08}
            blink={blink}
            headTiltDeg={interpolate(dustLift, [0, 0.5, 1], [6, -2, -5])}
            dustLevel={dustOnTurban}
            width={290}
          />
        </div>

        {/* Simbol cahaya lembut & partikel debu terangkat ke atas dari sorban Ammar */}
        <svg
          width={920}
          height={580}
          viewBox="0 0 920 580"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Kurva angin emas halus saat debu diusap */}
          {dustLift > 0.05 && dustLift < 0.95 && (
            <path
              d="M 480 232 Q 410 190 340 242"
              fill="none"
              stroke={AP6_COLORS.highlight}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="180"
              strokeDashoffset={interpolate(dustLift, [0, 0.5, 1], [180, 0, -180])}
              opacity={Math.sin(dustLift * Math.PI) * 0.78}
            />
          )}

          {DUST_PARTICLES.map((p) => {
            const localP = interpolate(frame, [118 + p.delay, 235 + p.delay], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: AP6_MOTION.easeOut,
            });
            if (localP <= 0 || localP >= 1) return null;
            return (
              <circle
                key={p.id}
                cx={p.baseX + p.driftX * localP}
                cy={p.baseY + p.driftY * localP}
                r={p.r * (1 - localP * 0.4)}
                fill={localP > 0.45 ? "#F4D584" : AP6_COLORS.clay}
                opacity={Math.sin(localP * Math.PI) * 0.85}
              />
            );
          })}
        </svg>

        {/* Label halus tanpa menggambarkan sosok beliau ﷺ */}
        <div
          style={{
            position: "absolute",
            top: 28,
            right: 28,
            padding: "12px 22px",
            borderRadius: 14,
            backgroundColor: "rgba(253, 252, 249, 0.92)",
            border: `1.5px solid ${AP6_COLORS.highlight}`,
            opacity: badgeSpring,
            transform: `translateY(${(1 - badgeSpring) * 14}px)`,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.serif,
              fontSize: 28,
              fontWeight: 700,
              color: AP6_COLORS.accent,
            }}
          >
            Rasulullah{" "}
            <span style={{ fontFamily: AP6_FONTS.arabic, fontSize: "1.22em" }}>ﷺ</span>{" "}
            bersabda
          </span>
        </div>
      </div>

      {/* Catatan adab & konteks tenang di bagian bawah */}
      <div
        style={{
          marginTop: 22,
          padding: "18px 26px",
          borderLeft: `4px solid ${AP6_COLORS.accent}`,
          backgroundColor: AP6_COLORS.surface,
          borderRadius: "0 14px 14px 0",
          opacity: interpolate(frame, [20, 48], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: AP6_FONTS.sans,
            fontSize: AP6_FONT_SIZES.bodyCompact,
            lineHeight: 1.4,
            color: AP6_COLORS.textSecondary,
          }}
        >
          Di sela kerja keras membangun masjid, debu tanah menempel di kepala Ammar — hingga sebuah nubuat besar terucap untuknya.
        </p>
      </div>
    </SceneFrame>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ArticulatedCanonicalSVG,
  FlexibleSpear,
} from "../../AmmarPart6_2D/components/ArticulatedCanonicalSVG";
import { MilkBowl } from "../../AmmarPart6_2D/components/EditorialProps";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 01 — Hook: Seteguk Susu di Medan Shiffin (0.00 -> 8.00s, 240 frames).
 * Full-screen senja gurun Shiffin dengan kamera zoom-in lembut, sorban bergerak,
 * tombak fleksibel, dan mangkuk susu bercahaya di atas cakrawala.
 */
export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const bowlSpring = spring({
    frame: Math.max(0, frame - 68),
    fps,
    config: AP7_MOTION.springPop,
  });

  const camZoom = interpolate(frame, [0, 240], [1.0, 1.1], {
    easing: AP7_MOTION.easeInOut,
  });
  const camPanY = interpolate(frame, [0, 240], [18, -8]);

  const windWave = Math.sin(frame * 0.22) * 11 + Math.sin(frame * 0.1) * 4;
  const spearFlex = Math.sin(frame * 0.18) * 0.4;
  const horizonY = 1235;

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #1E2836 0%, #3E4554 28%, #8F6854 54%, #D99B63 64.2%, #5C4435 64.5%, #372820 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Dunia kamera zoom lembut */}
      <AbsoluteFill
        style={{
          transformOrigin: "540px 980px",
          transform: `translateY(${camPanY}px) scale(${camZoom})`,
        }}
      >
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Matahari senja besar di ufuk */}
          <circle cx={540} cy={1020} r={340} fill="#F9C97E" opacity={0.14} />
          <circle cx={540} cy={1020} r={215} fill="#FDE0A6" opacity={0.28} />
          <circle cx={540} cy={1045} r={120} fill="#FFF2CE" opacity={0.46} />

          {/* Bintang senja tipis di langit atas */}
          {[
            [180, 320, 2.2],
            [310, 410, 1.8],
            [790, 290, 2.4],
            [910, 430, 1.9],
            [640, 240, 1.6],
            [420, 270, 1.5],
          ].map(([sx, sy, sr], idx) => (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={sr}
              fill="#FFF9E8"
              opacity={0.35 + Math.sin(frame * 0.08 + idx) * 0.25}
            />
          ))}

          {/* Bukit gurun Shiffin berlapis */}
          <path
            d={`M 0 ${horizonY} Q 240 ${horizonY - 95} 520 ${horizonY - 38} Q 820 ${horizonY - 120} 1080 ${horizonY - 25} L 1080 ${horizonY} Z`}
            fill="#6E4E3D"
            opacity={0.55}
          />
          <path
            d={`M 0 ${horizonY} Q 190 ${horizonY - 45} 450 ${horizonY - 18} Q 740 ${horizonY - 62} 1080 ${horizonY - 10} L 1080 ${horizonY} Z`}
            fill="#4D372B"
            opacity={0.85}
          />

          {/* Siluet tombak fleksibel di kejauhan (jauh dari mangkuk susu) */}
          {[
            { x: 86, tilt: -6, phase: 0.4, len: 290 },
            { x: 840, tilt: -8, phase: 0.9, len: 340 },
            { x: 935, tilt: 7, phase: 2.1, len: 320 },
          ].map((sp) => (
            <g
              key={sp.x}
              transform={`translate(${sp.x} ${horizonY + 4}) rotate(${sp.tilt})`}
              opacity={0.35}
            >
              <FlexibleSpear
                flex={Math.sin(frame * 0.14 + sp.phase) * 0.35}
                length={sp.len}
              />
            </g>
          ))}

          {/* Tanah gurun senja */}
          <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#3E2D24" />
          <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke="#E4BA7B" strokeWidth={2} opacity={0.38} />
          {/* Debu senja tertiup */}
          {[140, 360, 580, 820, 960].map((dx, i) => (
            <ellipse
              key={dx}
              cx={((dx + frame * (0.9 + (i % 3) * 0.3)) % 1260) - 90}
              cy={horizonY - 45 - (i % 3) * 65}
              rx={110 + (i % 2) * 45}
              ry={14}
              fill="#F5D399"
              opacity={0.09}
            />
          ))}
        </svg>

        {/* Karakter Ammar kanonis berdiri kokoh di ufuk senja */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 682,
            transform: "translateX(-50%)",
            zIndex: 5,
          }}
        >
          <ArticulatedCanonicalSVG
            role="ammar"
            height={540}
            flipX={1}
            weapon="spear"
            weaponFlex={spearFlex}
            frontShoulderDeg={-12}
            frontElbowDeg={-18}
            torsoLeanDeg={3}
            headTiltDeg={-3}
            turbanWaveDeg={-windWave}
            bobY={Math.sin(frame * 0.1) * 3}
          />
        </div>

        {/* Mangkuk susu bercahaya muncul tepat saat kata "seteguk susu" (~3.75s) */}
        {bowlSpring > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 760,
              opacity: bowlSpring,
              transform: `scale(${0.78 + bowlSpring * 0.22}) translateY(${Math.sin(frame * 0.09) * 8}px)`,
              zIndex: 7,
            }}
          >
            <MilkBowl
              size={220}
              ripplePhase={(frame / fps) * 0.7}
              glowOpacity={0.78}
            />
          </div>
        )}
      </AbsoluteFill>

      {/* Layer layar tetap: Header & Judul Pembuka */}
      <FullScreenHeader
        sceneNumber={AP7_SCENES.hook.number}
        sceneLabel={AP7_SCENES.hook.label}
        sceneStartFrame={AP7_SCENES.hook.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 16}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(200, 169, 107, 0.24)",
              border: `1.5px solid ${AP7_COLORS.highlight}`,
              color: "#F8E3AA",
              fontFamily: AP7_FONTS.sans,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Episode Terakhir · Part 7 (Tamat)
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.serif,
              fontSize: AP7_FONT_SIZES.hookTitle,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.14,
              textShadow: "0 4px 18px rgba(0,0,0,0.35)",
            }}
          >
            Seteguk Susu di{" "}
            <span style={{ color: "#F7D36C" }}>Medan Shiffin</span>
          </h1>

          <p
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.sans,
              fontSize: 28,
              fontWeight: 500,
              color: "rgba(255, 249, 236, 0.86)",
              lineHeight: 1.35,
            }}
          >
            Lebih dari 30 tahun sejak nubuat Rasulullah{" "}
            <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.28em" }}>
              ﷺ
            </span>
          </p>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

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
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP7_COLORS,
  AP7_FONT_SIZES,
  AP7_FONTS,
  AP7_MOTION,
  AP7_SAFE_ZONE,
  AP7_SCENES,
} from "../theme";

/**
 * Scene 06 — Gugur Syahid & Pertemuan Keluarga Yasir (65.27 -> 73.20s, 238 frames).
 * Full-screen 3 sudut kamera dinamis (tanpa gore):
 * - Shot 1 (0–92f): Ammar maju bertempur dengan pedang/tombak fleksibel & sorban berkibar
 * - Shot 2 (92–238f): Kamera menarik naik ke langit senja-bintang; 3 cahaya suci
 *   melambangkan Yasir, Sumayyah & Ammar kembali berkumpul di surga.
 */
export const Scene06Syahid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });

  const isReunionPhase = frame >= 92; // ~68.33s ("Janji Nabi tuntas, dan keluarga Yasir...")

  // Shot 1: Laju maju Ammar dengan kamera zoom-in & debu gurun
  const charge = interpolate(frame, [0, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeOut,
  });
  const camZoom1 = interpolate(frame, [0, 92], [1.0, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const goldenFade = interpolate(frame, [74, 96], [0, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Shot 2: Langit bintang tenang dengan 3 cahaya reuni (Yasir, Sumayyah, Ammar)
  const reunionSpring = spring({
    frame: Math.max(0, frame - 100),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const camZoom2 = interpolate(frame, [92, 238], [1.1, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const starsRise = interpolate(frame, [92, 238], [46, -12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const windWave = Math.sin(frame * 0.28) * 18 + 10;
  const swordFlex = Math.sin(frame * 0.26) * 0.45 + charge * 0.35;
  const horizonY = 1235;

  const badge = !isReunionPhase
    ? "Zoom Maju · Syahid di Medan"
    : "Langit Senja · Keluarga Syuhada";

  return (
    <AbsoluteFill
      style={{
        background: isReunionPhase
          ? "linear-gradient(180deg, #16222E 0%, #243847 36%, #3E545A 66%, #9E7C52 100%)"
          : "linear-gradient(180deg, #1E2534 0%, #4A3838 28%, #A65A38 56%, #F2BE78 64.2%, #473226 64.5%, #2B1F18 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {!isReunionPhase ? (
        <AbsoluteFill
          style={{
            transformOrigin: "540px 950px",
            transform: `scale(${camZoom1})`,
          }}
        >
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {/* Cahaya emas besar di ufuk kiri yang dituju Ammar */}
            <circle cx={240} cy={960} r={340} fill="#FFE2A1" opacity={0.22 + charge * 0.2} />
            <circle cx={240} cy={960} r={190} fill="#FFF2CE" opacity={0.34 + charge * 0.24} />

            {/* Tombak fleksibel latar */}
            {[
              { x: 180, tilt: 12, p: 0.2 },
              { x: 340, tilt: 16, p: 1.0 },
              { x: 860, tilt: -14, p: 0.7 },
              { x: 960, tilt: -10, p: 1.8 },
            ].map((sp) => (
              <g
                key={sp.x}
                transform={`translate(${sp.x} ${horizonY + 2}) rotate(${sp.tilt})`}
                opacity={0.36}
              >
                <FlexibleSpear
                  flex={Math.sin(frame * 0.24 + sp.p) * 0.5}
                  length={420}
                />
              </g>
            ))}

            {/* Tanah gurun & debu laju */}
            <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#36261E" />
            <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke="#F5C97B" strokeWidth={2.5} opacity={0.42} />

            {[520, 640, 760, 880].map((dx, i) => (
              <circle
                key={dx}
                cx={dx - charge * 120 + Math.sin(frame * 0.3 + i) * 18}
                cy={horizonY - 22 - ((frame * 2 + i * 16) % 45)}
                r={26 + (i % 3) * 16}
                fill="#F0D1A1"
                opacity={0.22 + charge * 0.14}
              />
            ))}
          </svg>

          {/* Ammar menerjang gagah menuju cahaya ufuk */}
          <div
            style={{
              position: "absolute",
              right: 170 + charge * 160,
              bottom: 682,
              zIndex: 6,
            }}
          >
            <ArticulatedCanonicalSVG
              role="ammar"
              height={550}
              flipX={1}
              weapon="sword"
              swordAngleDeg={128 + charge * 26}
              weaponFlex={swordFlex}
              swingArc={charge * 0.65}
              frontShoulderDeg={-24 - charge * 44}
              frontElbowDeg={-32 + charge * 18}
              backShoulderDeg={-10 + charge * 26}
              torsoLeanDeg={6 + charge * 12}
              headTiltDeg={2}
              turbanWaveDeg={-windWave}
              bobY={-Math.abs(Math.sin(frame * 0.32)) * 12}
            />
          </div>

          {/* Cahaya transisi emas bersih saat mencapai momen syahid (tanpa gore) */}
          {goldenFade > 0.02 && (
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 38% 50%, #FFF8DE 0%, rgba(247,211,108,0.8) 55%, rgba(200,169,107,0.5) 100%)",
                opacity: goldenFade,
                zIndex: 12,
              }}
            />
          )}
        </AbsoluteFill>
      ) : (
        /* ── Shot 2: 3 Cahaya Reuni Keluarga Yasir di Surga ── */
        <AbsoluteFill
          style={{
            transformOrigin: "540px 920px",
            transform: `scale(${camZoom2})`,
          }}
        >
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {/* Taburan bintang halus */}
            {[
              [140, 290, 2.4],
              [260, 440, 1.8],
              [410, 320, 2.0],
              [670, 270, 2.3],
              [820, 390, 1.9],
              [930, 520, 2.1],
              [190, 620, 1.7],
              [880, 720, 1.8],
              [350, 760, 1.5],
              [720, 680, 1.6],
            ].map(([sx, sy, sr], idx) => (
              <circle
                key={idx}
                cx={sx}
                cy={sy}
                r={sr}
                fill="#FFFDF2"
                opacity={0.42 + Math.sin(frame * 0.09 + idx * 0.9) * 0.28}
              />
            ))}

            {/* Busur cahaya penghubung tiga syuhada */}
            <g transform={`translate(0 ${starsRise})`} opacity={reunionSpring}>
              <path
                d="M 270 960 Q 540 730 810 960"
                fill="none"
                stroke={AP7_COLORS.highlight}
                strokeWidth={2.5}
                strokeDasharray="10 10"
                opacity={0.55}
              />

              {/* 3 Lentera/Bintang Cahaya: Yasir, Sumayyah, Ammar */}
              {[
                { x: 270, y: 960, label: "Yasir", sub: "Ayah" },
                { x: 540, y: 805, label: "Sumayyah", sub: "Syahidah Pertama" },
                { x: 810, y: 960, label: "Ammar", sub: "Syahid di Shiffin" },
              ].map((star, idx) => {
                const pulse = 1 + Math.sin(frame * 0.09 + idx * 1.3) * 0.08;
                return (
                  <g key={star.label} transform={`translate(${star.x} ${star.y})`}>
                    <circle cx={0} cy={0} r={96 * pulse} fill="#F7D36C" opacity={0.14} />
                    <circle cx={0} cy={0} r={58 * pulse} fill="#FFE9A3" opacity={0.28} />
                    <circle cx={0} cy={0} r={26} fill="#FFFDF4" />
                    <circle cx={0} cy={0} r={34} fill="none" stroke="#F7D36C" strokeWidth={2.5} opacity={0.85} />
                    <text
                      x={0}
                      y={114}
                      textAnchor="middle"
                      fill="#FFF9EC"
                      fontSize={34}
                      fontWeight={700}
                      fontFamily="Georgia, serif"
                    >
                      {star.label}
                    </text>
                    <text
                      x={0}
                      y={148}
                      textAnchor="middle"
                      fill="#F6E2A8"
                      fontSize={22}
                      fontWeight={600}
                      fontFamily="sans-serif"
                    >
                      {star.sub}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Cakrawala tenang di bawah */}
            <path
              d={`M 0 1320 Q 280 1240 540 1275 Q 820 1230 1080 1315 L 1080 1920 L 0 1920 Z`}
              fill="#1E2C36"
              opacity={0.78}
            />
          </svg>

          {/* Kartu ringkas janji Nabi tuntas */}
          <div
            style={{
              position: "absolute",
              left: AP7_SAFE_ZONE.left,
              right: AP7_SAFE_ZONE.right,
              bottom: AP7_SAFE_ZONE.bottom + 205,
              padding: "22px 28px",
              borderRadius: 20,
              backgroundColor: "rgba(253, 252, 249, 0.94)",
              border: `2.5px solid ${AP7_COLORS.highlight}`,
              textAlign: "center",
              opacity: reunionSpring,
              transform: `translateY(${(1 - reunionSpring) * 18}px)`,
            }}
          >
            <span
              style={{
                fontFamily: AP7_FONTS.sans,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: AP7_COLORS.highlightText,
              }}
            >
              Janji Nabi{" "}
              <span style={{ fontFamily: AP7_FONTS.arabic, fontSize: "1.28em" }}>
                ﷺ
              </span>{" "}
              Tuntas
            </span>
            <div
              style={{
                marginTop: 6,
                fontFamily: AP7_FONTS.serif,
                fontSize: 38,
                fontWeight: 700,
                color: AP7_COLORS.text,
              }}
            >
              Keluarga Yasir Berkumpul di Surga
            </div>
          </div>
        </AbsoluteFill>
      )}

      <FullScreenHeader
        sceneNumber={AP7_SCENES.syahid.number}
        sceneLabel={AP7_SCENES.syahid.label}
        sceneStartFrame={AP7_SCENES.syahid.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 14}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                fontFamily: AP7_FONTS.sans,
                fontSize: AP7_FONT_SIZES.kicker,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#F6E2A8",
              }}
            >
              Akhir Perjalanan
            </span>
            <span
              style={{
                padding: "4px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(30, 29, 27, 0.72)",
                color: AP7_COLORS.cream,
                fontFamily: AP7_FONTS.sans,
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              {badge}
            </span>
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: AP7_FONTS.serif,
              fontSize: AP7_FONT_SIZES.title,
              fontWeight: 700,
              color: AP7_COLORS.cream,
              lineHeight: 1.15,
            }}
          >
            {isReunionPhase ? (
              <>
                Reuni <span style={{ color: "#F7D36C" }}>Keluarga Syuhada</span>
              </>
            ) : (
              <>
                Gugur Syahid di{" "}
                <span style={{ color: "#F7D36C" }}>Medan Shiffin</span>
              </>
            )}
          </h2>
        </div>
      </FullScreenHeader>
    </AbsoluteFill>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Hejaz } from "../../AmmarPart6_2D/scenes/Hejaz";
import { CharacterRig } from "../components/CharacterRig";
import { CHARACTER_PRESETS } from "../components/characterPresets";
import {
  EmissiveBloomOrb,
  EuphratesReflectionBand,
  FlowWindWisps,
  ProceduralGrainOverlay,
  VolumetricLightShafts,
} from "../components/VisualFX";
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
 * - Shot 1 (0–92f): Medan Shiffin (`Hejaz place="badar"`) dengan 4 prajurit `CharacterRig`
 *   berbeda (Ammar sepuh + pengiring vs prajurit & komandan lawan) saling berhadapan,
 *   kamera zoom dinamis & kilatan benturan emas tanpa gore.
 * - Shot 2 (92–238f): Latar malam Hijaz (`Hejaz place="night"`) dengan 3 bintang reuni
 *   keluarga syuhada (Yasir, Sumayyah & Ammar) + refleksi planar di Sungai Eufrat.
 */
export const Scene06Syahid: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = frame < 43
    ? { azimuth: 12, elevation: 36 }
    : { azimuth: -23, elevation: 3 };
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP7_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP7_MOTION.springCalm });

  const isReunionPhase = frame >= 92;

  const goldenFade = interpolate(frame, [70, 92], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const reunionSpring = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: AP7_MOTION.springCalm,
  });
  const battleCamZoom = interpolate(frame, [0, 50, 92], [1.0, 1.16, 1.32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const camZoom2 = interpolate(frame, [92, 238], [1.08, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });
  const starsRise = interpolate(frame, [92, 238], [40, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const clashBurst = interpolate(frame, [52, 60, 74], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chargeShift = interpolate(frame, [0, 56], [0, 58], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP7_MOTION.easeInOut,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fadeIn }}>
      {!isReunionPhase ? (
        <AbsoluteFill
          style={{
            transformOrigin: "540px 960px",
            transform: `scale(${battleCamZoom})`,
          }}
        >
          <Hejaz place="badar" />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(16,24,34,0.70) 0%, rgba(44,32,24,0.16) 44%, rgba(24,18,14,0.42) 100%)",
            }}
          />

          {/* Pengiring Ammar (kanan belakang) */}
          <CharacterRig
            preset={CHARACTER_PRESETS.shiffin_ally}
            mode="battle_topdown"
            propOverride="spear"
            headingDeg={-90}
            camera={camera}
            windStrength={1.25}
            width={620}
            height={580}
            top={560}
            left={515 - chargeShift * 0.45}
          />

          {/* Prajurit lawan 1 (kiri belakang) */}
          <CharacterRig
            preset={CHARACTER_PRESETS.shiffin_soldier}
            mode="battle_topdown"
            propOverride="sword"
            hasShield
            headingDeg={90}
            camera={camera}
            windStrength={1.2}
            width={620}
            height={580}
            top={585}
            left={-65 + chargeShift * 0.55}
          />

          {/* Komandan lawan (kiri depan) */}
          <CharacterRig
            preset={CHARACTER_PRESETS.shiffin_commander}
            mode="battle_topdown"
            propOverride="sword"
            hasShield
            headingDeg={90}
            camera={camera}
            windStrength={1.3}
            width={680}
            height={640}
            top={640}
            left={-50 + chargeShift * 0.65}
          />

          {/* Ammar bin Yasir (kanan depan, maju gagah dengan pedang Shiffin!) */}
          <CharacterRig
            preset={CHARACTER_PRESETS.ammar_elderly}
            mode="battle_topdown"
            propOverride="sword"
            headingDeg={-90}
            camera={camera}
            windStrength={1.35}
            width={700}
            height={660}
            top={630}
            left={430 - chargeShift * 0.65}
          />

          <VolumetricLightShafts id="s06-rays" tone="sunset" originX={220} originY={180} intensity={0.2} />
          <FlowWindWisps tone="gold" count={24} opacity={0.48} areaTop={520} areaHeight={760} />

          {/* Kilatan benturan pedang-tombak bersih (tanpa gore) + bloom */}
          {clashBurst > 0.03 && (
            <>
              <EmissiveBloomOrb
                x={518}
                y={920}
                radius={105}
                color="#FFEFA8"
                intensity={clashBurst * 0.9}
              />
              <svg
                width={360}
                height={360}
                viewBox="0 0 360 360"
                style={{
                  position: "absolute",
                  left: "48%",
                  top: "48%",
                  transform: "translate(-50%, -50%)",
                  zIndex: 10,
                  pointerEvents: "none",
                }}
              >
                <circle
                  cx={180}
                  cy={180}
                  r={26 + (1 - clashBurst) * 110}
                  fill="none"
                  stroke="#FFFDF2"
                  strokeWidth={8 * clashBurst}
                  opacity={clashBurst * 0.9}
                />
                <circle
                  cx={180}
                  cy={180}
                  r={18 + (1 - clashBurst) * 44}
                  fill="#FFEFA8"
                  opacity={clashBurst * 0.62}
                />
              </svg>
            </>
          )}

          {/* Transisi cahaya emas bersih (tanpa gore) */}
          {goldenFade > 0.02 && (
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 46% 52%, #FFF9E2 0%, rgba(247,211,108,0.88) 54%, rgba(200,169,107,0.6) 100%)",
                opacity: goldenFade,
                zIndex: 12,
              }}
            />
          )}
          <ProceduralGrainOverlay opacity={0.045} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            transformOrigin: "540px 920px",
            transform: `scale(${camZoom2})`,
          }}
        >
          <Hejaz place="night" />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(12,24,34,0.52) 0%, rgba(16,32,42,0.18) 58%, rgba(16,24,30,0.45) 100%)",
            }}
          />

          {/* Refleksi planar 3 bintang reuni di Sungai Eufrat malam */}
          <EuphratesReflectionBand
            id="s06-eufrat"
            topY={1375}
            height={530}
            tone="night"
            orbX={540}
            orbColor="#F7D36C"
            extraOrbs={[
              { x: 270, color: "#FFE3A1", r: 42 },
              { x: 540, color: "#FFF2C4", r: 58 },
              { x: 810, color: "#FFE3A1", r: 42 },
            ]}
          />

          <VolumetricLightShafts id="s06-moon-rays" tone="moonlight" originX={540} originY={180} intensity={0.16} />

          {/* Emissive bloom lembut di belakang 3 bintang reuni */}
          <EmissiveBloomOrb x={270} y={960 + starsRise} radius={72} color="#F7D36C" intensity={0.48 * reunionSpring} />
          <EmissiveBloomOrb x={540} y={805 + starsRise} radius={86} color="#FFEBA8" intensity={0.6 * reunionSpring} />
          <EmissiveBloomOrb x={810} y={960 + starsRise} radius={72} color="#F7D36C" intensity={0.48 * reunionSpring} />

          <FlowWindWisps tone="silver" count={20} opacity={0.42} areaTop={340} areaHeight={940} />
          <ProceduralGrainOverlay opacity={0.04} />

          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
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
                opacity={0.45 + Math.sin(frame * 0.09 + idx * 0.9) * 0.28}
              />
            ))}

            <g transform={`translate(0 ${starsRise})`} opacity={reunionSpring}>
              <path
                d="M 270 960 Q 540 730 810 960"
                fill="none"
                stroke={AP7_COLORS.highlight}
                strokeWidth={2.5}
                strokeDasharray="10 10"
                opacity={0.62}
              />

              {[
                { x: 270, y: 960, label: "Yasir", sub: "Ayah" },
                { x: 540, y: 805, label: "Sumayyah", sub: "Syahidah Pertama" },
                { x: 810, y: 960, label: "Ammar", sub: "Syahid di Shiffin" },
              ].map((star, idx) => {
                const pulse = 1 + Math.sin(frame * 0.09 + idx * 1.3) * 0.08;
                return (
                  <g key={star.label} transform={`translate(${star.x} ${star.y})`}>
                    <circle cx={0} cy={0} r={96 * pulse} fill="#F7D36C" opacity={0.16} />
                    <circle cx={0} cy={0} r={58 * pulse} fill="#FFE9A3" opacity={0.3} />
                    <circle cx={0} cy={0} r={26} fill="#FFFDF4" />
                    <circle
                      cx={0}
                      cy={0}
                      r={34}
                      fill="none"
                      stroke="#F7D36C"
                      strokeWidth={2.5}
                      opacity={0.88}
                    />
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
          </svg>

          <div
            style={{
              position: "absolute",
              left: AP7_SAFE_ZONE.left,
              right: AP7_SAFE_ZONE.right,
              bottom: AP7_SAFE_ZONE.bottom + 205,
              padding: "22px 28px",
              borderRadius: 20,
              backgroundColor: "rgba(253, 252, 249, 0.95)",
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

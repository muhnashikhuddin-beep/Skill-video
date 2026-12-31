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
} from "../components/ArticulatedCanonicalSVG";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 06 — Bersama Bilal & Kaum Anshar Full Layar (63.30 -> 71.00s, 231 frames).
 *
 * Fitur sinematik sesuai permintaan:
 * - Bilal & Ammar membawa pedang Arab fleksibel & menerjang Umayyah bin Khalaf (tanpa gore)
 * - 4 Sudut Kamera Dinamis:
 *   1. Shot 1 (0–58f): Sudut Lebar / Belakang-Samping (mendekat)
 *   2. Shot 2 (58–108f): Sudut Atas / Top-Down Taktis (pengepungan Bilal, Ammar & Anshar)
 *   3. Shot 3 (108–162f): Front Close-Up Zoom (zoom-in tusukan pedang & kilatan benturan)
 *   4. Shot 4 (162–231f): Pull-Back Hero (Umayyah tumbang, Bilal & Ammar menurunkan pedang)
 * - Sorban bergerak tertiup angin (`turbanWaveDeg`)
 * - Pedang & tombak fleksibel melengkung mengikuti inersia (`weaponFlex`)
 */
export const Scene06Bilal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });

  // Transisi 4 shot kamera
  const isTopDown = frame >= 58 && frame < 108;
  const topDownProgress = interpolate(frame, [58, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gerak kamera (zoom + pan) untuk sudut belakang/depan/tarik
  const camZoom =
    frame < 58
      ? interpolate(frame, [0, 58], [1.0, 1.08], { easing: AP6_MOTION.easeInOut })
      : frame < 108
        ? 1.0
        : frame < 162
          ? interpolate(frame, [108, 128, 162], [1.08, 1.24, 1.28], {
              easing: AP6_MOTION.easeOut,
            })
          : interpolate(frame, [162, 231], [1.24, 1.0], {
              easing: AP6_MOTION.easeInOut,
            });

  const camPanX =
    frame < 58 ? interpolate(frame, [0, 58], [-12, 0], { easing: AP6_MOTION.easeInOut }) : 0;

  const camPanY =
    frame < 58
      ? interpolate(frame, [0, 58], [22, 0])
      : frame < 162
        ? interpolate(frame, [108, 130], [0, -14], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(frame, [162, 231], [-14, 0]);

  // Fase serangan / tusukan pedang (puncak tepat pada Shot 3: ~126–150f)
  const lunge =
    frame < 58
      ? interpolate(frame, [0, 58], [0, 0.25], { easing: AP6_MOTION.easeOut })
      : frame < 162
        ? interpolate(frame, [108, 130, 152], [0.25, 1.0, 0.88], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: AP6_MOTION.easeOut,
          })
        : interpolate(frame, [162, 200], [0.88, 0.12], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  const impactBurst = interpolate(frame, [126, 135, 160], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = impactBurst > 0.05 ? Math.sin(frame * 3.4) * impactBurst * 8 : 0;
  const shakeY = impactBurst > 0.05 ? Math.cos(frame * 2.9) * impactBurst * 4 : 0;

  // Gerak jatuh Umayyah sesudah tusukan (mulai 132f)
  const umayyahFall = interpolate(frame, [132, 182], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });

  // Gerak angin konstan + dorongan aksi pada sorban
  const windBase = Math.sin(frame * 0.25) * 12 + Math.sin(frame * 0.12) * 5;
  const bilalTurban = windBase - lunge * 16;
  const ammarTurban = -windBase + lunge * 14;
  const umayyahTurban = windBase + umayyahFall * 22;

  // Kelenturan pedang & tombak saat ayunan cepat
  const swordFlex =
    frame >= 112 && frame <= 156
      ? interpolate(frame, [112, 128, 140, 156], [-0.45, 0.9, -0.45, 0.08])
      : Math.sin(frame * 0.16) * 0.14;
  const swingArc = interpolate(frame, [114, 132, 150], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Sudut sendi bahu, siku & bilah pedang (Shot 3: tusuk horizontal lurus ke dada; Shot 4: angkat tenang diagonal ke atas menjauhi Umayyah)
  const attackShoulder =
    frame < 58
      ? interpolate(frame, [0, 58], [-18, -32])
      : frame < 162
        ? interpolate(frame, [108, 130, 160], [-36, -86, -72], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: AP6_MOTION.easeOut,
          })
        : interpolate(frame, [162, 204], [-72, -18], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  const attackElbow =
    frame < 162
      ? interpolate(frame, [108, 130, 160], [-42, -6, -8], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [162, 204], [-8, -38], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const attackSwordAngle =
    frame < 58
      ? interpolate(frame, [0, 58], [108, 120])
      : frame < 162
        ? interpolate(frame, [108, 130, 160], [122, 166, 164], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: AP6_MOTION.easeOut,
          })
        : interpolate(frame, [162, 204], [164, 96], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  const torsoLean = lunge * 14;

  // Jarak Bilal & Ammar dirancang agar ujung pedang tepat bertemu di dada Umayyah saat tusukan,
  // lalu mundur sedikit di Shot 4 agar Umayyah yang tumbang terbaring rapi di tengah.
  const bilalLeft =
    frame < 58
      ? 36 + lunge * 60
      : frame < 162
        ? 40 + lunge * 46
        : interpolate(frame, [162, 202], [80, 44], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: AP6_MOTION.easeOut,
          });
  const ammarRight = bilalLeft;

  const tagSpring = spring({
    frame: frame - 168,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const horizonY = 1235;

  const shotBadge =
    frame < 58
      ? "Kamera Belakang · Pendekatan"
      : isTopDown
        ? "Kamera Atas · Pengepungan Anshar"
        : frame < 162
          ? "Zoom Depan · Serangan Serempak"
          : "Kamera Tarik · Kemenangan";

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #C7DCD5 0%, #E0ECE7 28%, #F4EBD7 64.2%, #D8C19B 64.4%, #C5AA81 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* ── DUNIA ADEGAN YANG DIKENDALIKAN KAMERA ── */}
      {!isTopDown ? (
        <AbsoluteFill
          style={{
            transformOrigin: "540px 980px",
            transform: `translate(${camPanX + shakeX}px, ${camPanY + shakeY}px) scale(${camZoom})`,
          }}
        >
          {/* Latar lengkung arsitektur & cahaya */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <circle cx={540} cy={835} r={340} fill="#FAF0CF" opacity={0.62} />
            <circle cx={540} cy={835} r={220} fill="#FCECC0" opacity={0.55} />

            {/* Lengkung gerbang */}
            <path
              d={`M 54 ${horizonY} L 54 680 Q 54 345 540 345 Q 1026 345 1026 680 L 1026 ${horizonY}`}
              fill="none"
              stroke={AP6_COLORS.accent}
              strokeWidth={4}
              opacity={0.22}
            />
            <path
              d={`M 88 ${horizonY} L 88 690 Q 88 380 540 380 Q 992 380 992 690 L 992 ${horizonY}`}
              fill="none"
              stroke={AP6_COLORS.highlight}
              strokeWidth={2.5}
              opacity={0.38}
            />

            {/* Tombak Anshar FLEKSIBEL mengapit kiri & kanan */}
            {[
              { x: 118, tilt: 10, phase: 0.2 },
              { x: 205, tilt: 14, phase: 1.4 },
              { x: 875, tilt: -14, phase: 0.8 },
              { x: 962, tilt: -10, phase: 2.1 },
            ].map((sp) => {
              const spFlex = Math.sin(frame * 0.16 + sp.phase) * 0.45 + lunge * 0.35;
              return (
                <g
                  key={sp.x}
                  transform={`translate(${sp.x} ${horizonY - 6}) rotate(${sp.tilt})`}
                  opacity={0.52}
                >
                  <FlexibleSpear
                    flex={spFlex}
                    length={440}
                    flagColor={AP6_COLORS.accent}
                  />
                </g>
              );
            })}

            {/* Lantai ubin batu full-width */}
            <rect x={0} y={horizonY} width={1080} height={1920 - horizonY} fill="#D4BD96" />
            <line x1={0} y1={horizonY} x2={1080} y2={horizonY} stroke={AP6_COLORS.text} strokeWidth={3} />
            {[150, 345, 540, 735, 930].map((tx) => (
              <line
                key={tx}
                x1={tx}
                y1={horizonY}
                x2={tx + (tx - 540) * 0.65}
                y2={1920}
                stroke={AP6_COLORS.robeBrown}
                strokeWidth={2}
                opacity={0.22}
              />
            ))}
            {[1365, 1530, 1720].map((ty) => (
              <line key={ty} x1={0} y1={ty} x2={1080} y2={ty} stroke={AP6_COLORS.robeBrown} strokeWidth={1.8} opacity={0.18} />
            ))}

            {/* Bayangan lantai saat Umayyah tumbang di tengah */}
            {umayyahFall > 0.15 && (
              <ellipse
                cx={540}
                cy={horizonY - 8}
                rx={70 + umayyahFall * 135}
                ry={10 + umayyahFall * 6}
                fill="#4D3D2A"
                opacity={umayyahFall * 0.24}
              />
            )}
          </svg>

          {/* ── Umayyah bin Khalaf di tengah-belakang (sasaran serangan, tanpa gore) ── */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 690 - umayyahFall * 166,
              transform: `translateX(-50%)`,
              zIndex: 4,
            }}
          >
            <ArticulatedCanonicalSVG
              role="umayyah"
              height={490}
              flipX={1}
              weapon="spear"
              weaponFlex={Math.sin(frame * 0.2) * 0.35 - umayyahFall * 0.7}
              frontShoulderDeg={-6 + umayyahFall * 46}
              frontElbowDeg={-6 + umayyahFall * 28}
              torsoLeanDeg={-impactBurst * 16 - umayyahFall * 12}
              headTiltDeg={-impactBurst * 12}
              turbanWaveDeg={umayyahTurban}
              wholeOrigin="50% 50%"
              wholeTiltDeg={umayyahFall * 90}
              wholeScale={interpolate(umayyahFall, [0, 1], [1, 0.78])}
              opacity={interpolate(umayyahFall, [0, 1], [1, 0.68])}
              filter={umayyahFall > 0.4 ? "grayscale(0.38)" : undefined}
            />
          </div>

          {/* ── Bilal bin Rabah (kiri, menerjang membawa pedang fleksibel) ── */}
          <div
            style={{
              position: "absolute",
              left: bilalLeft,
              bottom: 685,
              zIndex: 6,
            }}
          >
            <ArticulatedCanonicalSVG
              role="bilal"
              height={525}
              flipX={1}
              weapon="sword"
              swordAngleDeg={attackSwordAngle}
              weaponFlex={swordFlex}
              swingArc={swingArc}
              frontShoulderDeg={attackShoulder}
              frontElbowDeg={attackElbow}
              backShoulderDeg={-12 + lunge * 24}
              torsoLeanDeg={torsoLean}
              headTiltDeg={lunge * 4}
              turbanWaveDeg={bilalTurban}
              bobY={-Math.abs(Math.sin(frame * 0.28)) * (lunge * 10)}
            />
          </div>

          {/* ── Ammar bin Yasir (kanan, menerjang membawa pedang fleksibel) ── */}
          <div
            style={{
              position: "absolute",
              right: ammarRight,
              bottom: 685,
              zIndex: 6,
            }}
          >
            <ArticulatedCanonicalSVG
              role="ammar"
              height={525}
              flipX={1}
              weapon="sword"
              swordAngleDeg={attackSwordAngle}
              weaponFlex={-swordFlex}
              swingArc={swingArc}
              frontShoulderDeg={attackShoulder}
              frontElbowDeg={attackElbow}
              backShoulderDeg={-12 + lunge * 24}
              torsoLeanDeg={torsoLean}
              headTiltDeg={lunge * 4}
              turbanWaveDeg={ammarTurban}
              bobY={-Math.abs(Math.sin(frame * 0.28 + 1.1)) * (lunge * 10)}
            />
          </div>

          {/* Aksen kedalaman kamera belakang di tepi depan pada Shot 1 */}
          {frame < 58 && (
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none", opacity: 0.26 }}
            >
              <g transform={`translate(-10 1560) rotate(12)`}>
                <FlexibleSpear flex={Math.sin(frame * 0.18) * 0.4} length={460} />
              </g>
              <g transform={`translate(1090 1560) rotate(-12)`}>
                <FlexibleSpear flex={-Math.sin(frame * 0.18 + 0.8) * 0.4} length={460} />
              </g>
            </svg>
          )}

          {/* Kilatan benturan pedang tepat di dada Umayyah (editorial, bersih, tanpa darah) */}
          {impactBurst > 0.03 && (
            <svg
              width={460}
              height={460}
              viewBox="0 0 460 460"
              style={{
                position: "absolute",
                left: "50%",
                top: 914,
                transform: "translate(-50%, -50%)",
                zIndex: 9,
                pointerEvents: "none",
              }}
            >
              <circle
                cx={230}
                cy={230}
                r={32 + (1 - impactBurst) * 128}
                fill="none"
                stroke="#FFFDF2"
                strokeWidth={9 * impactBurst}
                opacity={impactBurst * 0.95}
              />
              <circle
                cx={230}
                cy={230}
                r={20 + (1 - impactBurst) * 58}
                fill="#FFF8DA"
                opacity={impactBurst * 0.78}
              />
              {[-70, -35, 0, 35, 70, 120, 160, 200, 240, 290].map((ang, i) => {
                const rad = (ang * Math.PI) / 180;
                const r1 = 22 + (1 - impactBurst) * 30;
                const r2 = r1 + 64 * impactBurst;
                return (
                  <line
                    key={i}
                    x1={230 + Math.cos(rad) * r1}
                    y1={230 + Math.sin(rad) * r1}
                    x2={230 + Math.cos(rad) * r2}
                    y2={230 + Math.sin(rad) * r2}
                    stroke={i % 2 === 0 ? "#FFFFFF" : AP6_COLORS.highlight}
                    strokeWidth={6}
                    strokeLinecap="round"
                    opacity={impactBurst}
                  />
                );
              })}
            </svg>
          )}

          {/* Kepulan debu kaki saat menerjang & Umayyah tumbang */}
          {(lunge > 0.35 || umayyahFall > 0.1) && (
            <svg
              width={1080}
              height={260}
              viewBox="0 0 1080 260"
              style={{
                position: "absolute",
                left: 0,
                bottom: 615,
                zIndex: 5,
                pointerEvents: "none",
              }}
            >
              {[320, 440, 540, 650, 760].map((dx, i) => (
                <circle
                  key={dx}
                  cx={dx + Math.sin(frame * 0.2 + i) * 18}
                  cy={165 - ((frame * 1.4 + i * 16) % 50)}
                  r={24 + (i % 3) * 14 + umayyahFall * 22}
                  fill="#EFE2C6"
                  opacity={Math.max(0, 0.42 - umayyahFall * 0.18)}
                />
              ))}
            </svg>
          )}
        </AbsoluteFill>
      ) : (
        /* ── SHOT 2: SUDUT ATAS / TOP-DOWN TAKTIS (Pengepungan Bilal, Ammar & Anshar) ── */
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 52%, #EEDFB8 0%, #D7BF90 62%, #B99F72 100%)",
          }}
        >
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Lingkaran medan taktis */}
            <circle cx={540} cy={960} r={420} fill="none" stroke={AP6_COLORS.text} strokeWidth={2.5} strokeDasharray="10 12" opacity={0.28} />
            <circle cx={540} cy={960} r={280} fill="none" stroke={AP6_COLORS.accent} strokeWidth={2.5} opacity={0.28} />
            <circle cx={540} cy={960} r={145} fill="none" stroke={AP6_COLORS.danger} strokeWidth={2.5} opacity={0.35} />

            {/* Umayyah bin Khalaf di titik tengah dari tampak atas */}
            <g transform="translate(540 960)">
              <circle cx={0} cy={0} r={64} fill="#5c363a" stroke={AP6_COLORS.highlight} strokeWidth={5} />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill="#FFF9EC"
                fontSize={17}
                fontWeight={800}
                letterSpacing="0.06em"
                fontFamily="sans-serif"
              >
                UMAYYAH
              </text>
            </g>

            {/* 5 Anshar dari sudut atas mengepung lingkaran luar dengan tombak lentur */}
            {[-145, -105, -70, 75, 115].map((ang, i) => {
              const rad = (ang * Math.PI) / 180;
              const r = 365 - topDownProgress * 92;
              const ax = 540 + Math.cos(rad) * r;
              const ay = 960 + Math.sin(rad) * r;
              const spearLen = 96;
              const bend = Math.sin(frame * 0.25 + i * 1.1) * 10;
              return (
                <g key={i} transform={`translate(${ax} ${ay}) rotate(${ang + 180})`}>
                  <path
                    d={`M 0 0 Q ${spearLen * 0.5} ${bend} ${spearLen} ${bend * 0.4}`}
                    fill="none"
                    stroke={AP6_COLORS.text}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${spearLen + 18},${bend * 0.4} ${spearLen - 4},${bend * 0.4 - 8} ${spearLen - 4},${bend * 0.4 + 8}`}
                    fill={AP6_COLORS.accent}
                  />
                  <circle cx={0} cy={0} r={28} fill={AP6_COLORS.accent} stroke="#FFF9EC" strokeWidth={3} />
                </g>
              );
            })}

            {/* Bilal (kiri) mendekat dari samping dengan panah tusukan */}
            <g transform={`translate(${175 + topDownProgress * 205} 960)`}>
              <path d="M 52 0 L 118 0" stroke={AP6_COLORS.clay} strokeWidth={8} strokeLinecap="round" />
              <polygon points="136,0 112,-12 112,12" fill={AP6_COLORS.clay} />
              <circle cx={0} cy={0} r={48} fill="#852e25" stroke="#FFF9EC" strokeWidth={5} />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill="#FFF9EC"
                fontSize={17}
                fontWeight={800}
                letterSpacing="0.06em"
                fontFamily="sans-serif"
              >
                BILAL
              </text>
            </g>

            {/* Ammar (kanan) mendekat dari samping dengan panah tusukan */}
            <g transform={`translate(${905 - topDownProgress * 205} 960)`}>
              <path d="M -52 0 L -118 0" stroke={AP6_COLORS.accent} strokeWidth={8} strokeLinecap="round" />
              <polygon points="-136,0 -112,-12 -112,12" fill={AP6_COLORS.accent} />
              <circle cx={0} cy={0} r={48} fill="#17645c" stroke="#FFF9EC" strokeWidth={5} />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill="#FFF9EC"
                fontSize={16}
                fontWeight={800}
                letterSpacing="0.06em"
                fontFamily="sans-serif"
              >
                AMMAR
              </text>
            </g>

            {/* Keterangan sudut atas */}
            <text x={540} y={1360} textAnchor="middle" fill={AP6_COLORS.text} fontSize={30} fontWeight={700} fontFamily="sans-serif">
              Pengepungan dari Kedua Sisi
            </text>
          </svg>
        </AbsoluteFill>
      )}

      {/* ── LAYER LAYAR TETAP (Header, Label Kamera, Kartu Akhir) ── */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.bilal.number}
        sceneLabel={AP6_SCENES.bilal.label}
        sceneStartFrame={AP6_SCENES.bilal.from}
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
                fontFamily: AP6_FONTS.sans,
                fontSize: AP6_FONT_SIZES.kicker,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: AP6_COLORS.accent,
              }}
            >
              Persaudaraan di Medan Badar
            </span>
            <span
              style={{
                padding: "4px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(30, 29, 27, 0.8)",
                color: "#FFF9EC",
                fontFamily: AP6_FONTS.sans,
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              {shotBadge}
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.title,
              fontWeight: 700,
              color: AP6_COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Ammar, Bilal &amp;{" "}
            <span style={{ color: AP6_COLORS.clay }}>Kaum Anshar</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Kartu penutup muncul sesudah serangan selesai (Shot 4) */}
      {tagSpring > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: AP6_SAFE_ZONE.left,
            right: AP6_SAFE_ZONE.right,
            bottom: AP6_SAFE_ZONE.bottom + 145,
            padding: "20px 28px",
            borderRadius: 20,
            backgroundColor: "rgba(253, 252, 249, 0.96)",
            border: `2.5px solid ${AP6_COLORS.highlight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            opacity: tagSpring,
            transform: `translateY(${(1 - tagSpring) * 14}px)`,
            zIndex: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span
              style={{
                fontFamily: AP6_FONTS.sans,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: AP6_COLORS.highlightText,
              }}
            >
              Tuntasnya Dendam Lama
            </span>
            <span
              style={{
                fontFamily: AP6_FONTS.serif,
                fontSize: 36,
                fontWeight: 700,
                color: AP6_COLORS.text,
                lineHeight: 1.15,
              }}
            >
              Umayyah bin Khalaf Gugur
            </span>
          </div>

          <svg width={56} height={56} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
            <circle cx={26} cy={26} r={23} fill={AP6_COLORS.accent} />
            <path d="M 15 27 L 23 35 L 38 19" fill="none" stroke="#FFFDF8" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, FONT_WEIGHTS } from "../../config/theme";
import { WUDU_COLORS, WuduSpeaker } from "../../config/wuduIdzar";

export interface AnimatedSpeakerCharactersProps {
  activeSpeaker: WuduSpeaker;
  turnId: number;
  /** Frame mulai giliran bicara aktif (relatif terhadap dialog sequence) */
  turnStartFrame: number;
}

/**
 * Mengembalikan nilai bukaan mata (0 = tertutup penuh, 1 = terbuka penuh)
 * dengan kedipan berkala alami setiap ~3–4 detik.
 */
const getBlinkOpen = (frame: number, period: number, phase: number): number => {
  const t = (frame + phase) % period;
  if (t < 3) {
    return interpolate(t, [0, 3], [1, 0.08], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (t < 6) {
    return interpolate(t, [3, 6], [0.08, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return 1;
};

/**
 * Mengembalikan nilai bukaan mulut (0–1) untuk lip-sync sederhana
 * hanya saat karakter aktif berbicara.
 */
const getMouthOpen = (frame: number, isActive: boolean, seed: number): number => {
  if (!isActive) return 0;
  const waveA = 0.5 + 0.5 * Math.sin(frame * 0.42 + seed);
  const waveB = 0.5 + 0.5 * Math.sin(frame * 0.71 + seed * 1.7);
  const pauseGate = Math.sin(frame * 0.09 + seed * 0.5) > -0.78 ? 1 : 0.12;
  return (waveA * 0.55 + waveB * 0.45) * pauseGate;
};

/**
 * Komponen 2 karakter SVG minimalis modern (Zainab & Fatimah) dengan:
 * - Crossfade & slide halus (12 frame) saat berganti pembicara aktif.
 * - Lip-sync sederhana mengikuti ritme bicara saat aktif.
 * - Kedipan mata berkala (~3–4 detik) dan gerakan napas lembut (2–3 px).
 * - Bahasa tubuh kontekstual: Zainab mengangguk/gestur tangan saat menjelaskan,
 *   Fatimah memiringkan kepala saat bertanya (giliran 2 & 4) & mengangguk di akhir (giliran 6).
 */
export const AnimatedSpeakerCharacters: React.FC<
  AnimatedSpeakerCharactersProps
> = ({ activeSpeaker, turnId, turnStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localTurnFrame = Math.max(0, frame - turnStartFrame);
  const switchSpring = spring({
    frame: localTurnFrame,
    fps,
    config: { damping: 180, stiffness: 160, mass: 0.9 },
    durationInFrames: 14,
  });

  // Zainab aktif pada giliran 1, 3, 5; Fatimah pada 2, 4, 6.
  // Saat turnStartFrame === 0 (awal dialog), langsung tampilkan Zainab penuh.
  const isFirstTurn = turnId === 1;
  const zainabTarget = activeSpeaker === "zainab" ? 1 : 0;
  const zainabPresence = isFirstTurn
    ? 1
    : activeSpeaker === "zainab"
      ? switchSpring
      : 1 - switchSpring;
  const fatimahPresence = 1 - zainabPresence;

  // Parameter visual per karakter
  const zainabOpacity = interpolate(zainabPresence, [0, 1], [0.3, 1]);
  const zainabScale = interpolate(zainabPresence, [0, 1], [0.88, 1.03]);
  const zainabSlideX = interpolate(zainabPresence, [0, 1], [-18, 14]);

  const fatimahOpacity = interpolate(fatimahPresence, [0, 1], [0.3, 1]);
  const fatimahScale = interpolate(fatimahPresence, [0, 1], [0.88, 1.03]);
  const fatimahSlideX = interpolate(fatimahPresence, [0, 1], [18, -14]);

  // Napas lembut (2.5 px)
  const zainabBreathY = Math.sin(frame * 0.085) * 2.5;
  const fatimahBreathY = Math.sin(frame * 0.085 + 1.6) * 2.5;

  // Kedipan mata berkala (~3.4s dan ~3.9s)
  const zainabEyeOpen = getBlinkOpen(frame, 102, 24);
  const fatimahEyeOpen = getBlinkOpen(frame, 117, 68);

  // Lip-sync hanya saat aktif
  const zainabMouth = getMouthOpen(frame, activeSpeaker === "zainab", 0.3);
  const fatimahMouth = getMouthOpen(frame, activeSpeaker === "fatimah", 2.1);

  // Bahasa tubuh kontekstual Zainab: anggukan tegas & gestur tangan saat menjelaskan
  const isZainabExplaining = turnId === 3 || turnId === 5;
  const zainabNod =
    activeSpeaker === "zainab"
      ? isZainabExplaining
        ? Math.sin(frame * 0.12) * 2.4
        : Math.sin(frame * 0.09) * 1.2
      : 0;
  const zainabHandRaise =
    activeSpeaker === "zainab"
      ? isZainabExplaining
        ? Math.sin(frame * 0.14) * 7 - 6
        : Math.sin(frame * 0.1) * 3 - 2
      : 8;

  // Bahasa tubuh kontekstual Fatimah: miring kepala saat bertanya (2 & 4), mengangguk di akhir (6)
  const isFatimahAsking = turnId === 2 || turnId === 4;
  const isFatimahUnderstanding = turnId === 6;
  const fatimahHeadTilt =
    activeSpeaker === "fatimah"
      ? isFatimahAsking
        ? -4.5 + Math.sin(frame * 0.07) * 1.8
        : isFatimahUnderstanding
          ? Math.sin(frame * 0.14) * 2.8
          : 0
      : 0;
  const fatimahNodY =
    activeSpeaker === "fatimah" && isFatimahUnderstanding
      ? Math.max(0, Math.sin(frame * 0.14)) * 4.5
      : 0;

  // Supaya TS tidak memperingatkan variabel tidak terpakai
  void zainabTarget;

  return (
    <div
      style={{
        width: "100%",
        height: 256,
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        padding: "0 24px",
        boxSizing: "border-box",
        backgroundColor: "rgba(255, 255, 255, 0.72)",
        borderRadius: 30,
        border: `2px solid ${COLORS.borderLight}`,
        boxShadow: "0 10px 26px -18px rgba(15, 23, 42, 0.14)",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {/* Latar lengkung lembut dekoratif di belakang karakter */}
      <svg
        width={888}
        height={256}
        viewBox="0 0 888 256"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <circle
          cx={230}
          cy={265}
          r={190}
          fill={WUDU_COLORS.zainabSoft}
          opacity={0.45 * zainabOpacity + 0.1}
        />
        <circle
          cx={658}
          cy={265}
          r={190}
          fill={WUDU_COLORS.fatimahSoft}
          opacity={0.45 * fatimahOpacity + 0.1}
        />
        {/* Garis pemisah tipis halus */}
        <line
          x1={444}
          y1={36}
          x2={444}
          y2={220}
          stroke={COLORS.borderLight}
          strokeWidth={2}
          strokeDasharray="6 6"
          opacity={0.75}
        />
      </svg>

      {/* === KARAKTER KIRI: ZAINAB === */}
      <div
        style={{
          position: "relative",
          zIndex: activeSpeaker === "zainab" ? 3 : 1,
          width: "46%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          opacity: zainabOpacity,
          transform: `translateX(${zainabSlideX}px) scale(${zainabScale})`,
          transformOrigin: "center bottom",
        }}
      >
        <svg
          width={290}
          height={244}
          viewBox="0 0 290 244"
          style={{ display: "block", overflow: "visible" }}
        >
          {/* Tubuh & bahu */}
          <g transform={`translate(0, ${zainabBreathY})`}>
            <path
              d="M 56 244 C 58 186, 94 156, 145 156 C 196 156, 232 186, 234 244 Z"
              fill={WUDU_COLORS.hijabZainab}
              stroke={WUDU_COLORS.zainab}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Lipatan kerudung depan */}
            <path
              d="M 96 172 Q 145 206 194 172"
              fill="none"
              stroke={WUDU_COLORS.hijabZainabShade}
              strokeWidth={5}
              strokeLinecap="round"
            />

            {/* Kepala (mengangguk lembut saat berbicara) */}
            <g
              transform={`translate(145, 118) rotate(${zainabNod}) translate(-145, -118)`}
            >
              {/* Siluet belakang hijab */}
              <path
                d="M 90 112 C 88 56, 112 24, 148 24 C 184 24, 208 56, 206 112 C 205 142, 192 162, 174 170 L 116 170 C 98 162, 91 142, 90 112 Z"
                fill={WUDU_COLORS.hijabZainab}
                stroke={WUDU_COLORS.zainab}
                strokeWidth={3}
              />
              {/* Aksen ciput/dalam hijab */}
              <path
                d="M 108 66 Q 145 48 182 66"
                fill="none"
                stroke={WUDU_COLORS.hijabZainabShade}
                strokeWidth={8}
                strokeLinecap="round"
              />
              {/* Wajah oval minimalis menghadap sedikit ke kanan */}
              <ellipse
                cx={149}
                cy={106}
                rx={42}
                ry={49}
                fill={WUDU_COLORS.skin}
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.5}
              />
              {/* Rona pipi sangat lembut */}
              <ellipse
                cx={126}
                cy={116}
                rx={8}
                ry={4.5}
                fill="#E8B4A6"
                opacity={0.42}
              />
              <ellipse
                cx={172}
                cy={116}
                rx={8}
                ry={4.5}
                fill="#E8B4A6"
                opacity={0.42}
              />
              {/* Alis */}
              <path
                d="M 122 90 Q 133 85 142 89"
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <path
                d="M 157 89 Q 166 85 176 90"
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              {/* Mata (berkedip alami) */}
              <ellipse
                cx={133}
                cy={102}
                rx={4.6}
                ry={Math.max(0.9, 5 * zainabEyeOpen)}
                fill={WUDU_COLORS.skinStroke}
              />
              <ellipse
                cx={166}
                cy={102}
                rx={4.6}
                ry={Math.max(0.9, 5 * zainabEyeOpen)}
                fill={WUDU_COLORS.skinStroke}
              />
              {/* Hidung mungil lembut */}
              <path
                d="M 151 107 Q 154 114 149 116"
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.65}
              />
              {/* Mulut / lip-sync */}
              {activeSpeaker === "zainab" && zainabMouth > 0.14 ? (
                <ellipse
                  cx={150}
                  cy={129}
                  rx={6 + zainabMouth * 4.5}
                  ry={2.2 + zainabMouth * 6}
                  fill={WUDU_COLORS.lipActive}
                  stroke={WUDU_COLORS.skinStroke}
                  strokeWidth={1.8}
                />
              ) : (
                <path
                  d="M 140 128 Q 150 135 160 128"
                  fill="none"
                  stroke={WUDU_COLORS.lipNeutral}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              )}
            </g>

            {/* Tangan lembut bergerak saat menjelaskan */}
            <g transform={`translate(0, ${zainabHandRaise})`}>
              <path
                d="M 204 232 Q 218 198 228 184"
                fill="none"
                stroke={WUDU_COLORS.zainab}
                strokeWidth={16}
                strokeLinecap="round"
                opacity={0.2}
              />
              <path
                d="M 196 232 Q 210 202 222 184"
                fill="none"
                stroke={WUDU_COLORS.skin}
                strokeWidth={14}
                strokeLinecap="round"
              />
              <circle
                cx={224}
                cy={181}
                r={9.5}
                fill={WUDU_COLORS.skin}
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.2}
              />
            </g>
          </g>

          {/* Badge nama mini di bawah bahu */}
          <rect
            x={94}
            y={204}
            width={102}
            height={30}
            rx={15}
            fill={activeSpeaker === "zainab" ? WUDU_COLORS.zainab : "#FFFFFF"}
            stroke={WUDU_COLORS.zainabBorder}
            strokeWidth={2}
          />
          <text
            x={145}
            y={225}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={16}
            fontWeight={FONT_WEIGHTS.bold}
            fill={activeSpeaker === "zainab" ? "#FFFFFF" : WUDU_COLORS.zainab}
          >
            Zainab
          </text>
        </svg>
      </div>

      {/* === KARAKTER KANAN: FATIMAH === */}
      <div
        style={{
          position: "relative",
          zIndex: activeSpeaker === "fatimah" ? 3 : 1,
          width: "46%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          opacity: fatimahOpacity,
          transform: `translateX(${fatimahSlideX}px) scale(${fatimahScale})`,
          transformOrigin: "center bottom",
        }}
      >
        <svg
          width={290}
          height={244}
          viewBox="0 0 290 244"
          style={{ display: "block", overflow: "visible" }}
        >
          {/* Tubuh & bahu */}
          <g transform={`translate(0, ${fatimahBreathY})`}>
            <path
              d="M 56 244 C 58 186, 94 156, 145 156 C 196 156, 232 186, 234 244 Z"
              fill={WUDU_COLORS.hijabFatimah}
              stroke={WUDU_COLORS.fatimah}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path
              d="M 96 172 Q 145 206 194 172"
              fill="none"
              stroke={WUDU_COLORS.hijabFatimahShade}
              strokeWidth={5}
              strokeLinecap="round"
            />

            {/* Kepala (miring saat bertanya, mengangguk saat paham) */}
            <g
              transform={`translate(145, ${118 + fatimahNodY}) rotate(${fatimahHeadTilt}) translate(-145, -118)`}
            >
              {/* Siluet belakang hijab */}
              <path
                d="M 88 112 C 86 56, 110 24, 146 24 C 182 24, 206 56, 204 112 C 202 142, 190 162, 172 170 L 114 170 C 96 162, 89 142, 88 112 Z"
                fill={WUDU_COLORS.hijabFatimah}
                stroke={WUDU_COLORS.fatimah}
                strokeWidth={3}
              />
              {/* Aksen ciput/dalam hijab */}
              <path
                d="M 106 66 Q 144 48 180 66"
                fill="none"
                stroke={WUDU_COLORS.hijabFatimahShade}
                strokeWidth={8}
                strokeLinecap="round"
              />
              {/* Wajah oval minimalis menghadap sedikit ke kiri */}
              <ellipse
                cx={141}
                cy={106}
                rx={42}
                ry={49}
                fill={WUDU_COLORS.skin}
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.5}
              />
              {/* Rona pipi sangat lembut */}
              <ellipse
                cx={118}
                cy={116}
                rx={8}
                ry={4.5}
                fill="#E8B4A6"
                opacity={0.42}
              />
              <ellipse
                cx={164}
                cy={116}
                rx={8}
                ry={4.5}
                fill="#E8B4A6"
                opacity={0.42}
              />
              {/* Alis */}
              <path
                d={
                  isFatimahAsking && activeSpeaker === "fatimah"
                    ? "M 114 88 Q 124 81 134 88"
                    : "M 114 90 Q 124 85 134 89"
                }
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <path
                d={
                  isFatimahAsking && activeSpeaker === "fatimah"
                    ? "M 149 88 Q 158 81 168 88"
                    : "M 149 89 Q 158 85 168 90"
                }
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              {/* Mata (berkedip alami) */}
              <ellipse
                cx={124}
                cy={102}
                rx={4.6}
                ry={Math.max(0.9, 5 * fatimahEyeOpen)}
                fill={WUDU_COLORS.skinStroke}
              />
              <ellipse
                cx={157}
                cy={102}
                rx={4.6}
                ry={Math.max(0.9, 5 * fatimahEyeOpen)}
                fill={WUDU_COLORS.skinStroke}
              />
              {/* Hidung mungil lembut */}
              <path
                d="M 139 107 Q 136 114 141 116"
                fill="none"
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.65}
              />
              {/* Mulut / lip-sync */}
              {activeSpeaker === "fatimah" && fatimahMouth > 0.14 ? (
                <ellipse
                  cx={140}
                  cy={129}
                  rx={6 + fatimahMouth * 4.5}
                  ry={2.2 + fatimahMouth * 6}
                  fill={WUDU_COLORS.lipActive}
                  stroke={WUDU_COLORS.skinStroke}
                  strokeWidth={1.8}
                />
              ) : (
                <path
                  d="M 130 128 Q 140 135 150 128"
                  fill="none"
                  stroke={WUDU_COLORS.lipNeutral}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              )}
            </g>

            {/* Tangan lembut saat bertanya / mengangguk */}
            <g
              transform={`translate(0, ${
                activeSpeaker === "fatimah" && isFatimahAsking
                  ? -4 + Math.sin(frame * 0.11) * 4
                  : 8
              })`}
            >
              <path
                d="M 94 232 Q 80 202 68 184"
                fill="none"
                stroke={WUDU_COLORS.skin}
                strokeWidth={14}
                strokeLinecap="round"
              />
              <circle
                cx={66}
                cy={181}
                r={9.5}
                fill={WUDU_COLORS.skin}
                stroke={WUDU_COLORS.skinStroke}
                strokeWidth={2.2}
              />
            </g>
          </g>

          {/* Badge nama mini di bawah bahu */}
          <rect
            x={94}
            y={204}
            width={102}
            height={30}
            rx={15}
            fill={activeSpeaker === "fatimah" ? WUDU_COLORS.fatimah : "#FFFFFF"}
            stroke={WUDU_COLORS.fatimahBorder}
            strokeWidth={2}
          />
          <text
            x={145}
            y={225}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontSize={16}
            fontWeight={FONT_WEIGHTS.bold}
            fill={activeSpeaker === "fatimah" ? "#FFFFFF" : WUDU_COLORS.fatimah}
          >
            Fatimah
          </text>
        </svg>
      </div>
    </div>
  );
};

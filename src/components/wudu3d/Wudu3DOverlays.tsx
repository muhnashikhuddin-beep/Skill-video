import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ARABIC_TEXT_STYLE, COLORS, FONTS, FONT_WEIGHTS, SAFE_ZONE } from "../../config/theme";
import {
  DialogTurn,
  SubtitleSegment,
  WUDU_COLORS,
  WUDU_DIALOG_FRAMES,
  WUDU_DIALOG_TURNS,
  WUDU_INTRO_FRAMES,
  WUDU_KITAB_REFS,
  WUDU_SUBTITLE_SEGMENTS,
} from "../../config/wuduIdzar";
import { KitabReferenceCard } from "../wudu/KitabReferenceCard";

const ARABIC_TERM = "الْعِذَارُ";

/**
 * Merender teks subtitle dengan highlight kuning (#FDE047) pada kata/frasa aktif
 * dan font Amiri (RTL, lineHeight 1.9, letterSpacing 0) untuk lafadz الْعِذَارُ.
 */
const renderHighlightedSubtitle = (
  text: string,
  progress: number,
): React.ReactNode => {
  const words = text.split(" ");
  const activeCount = Math.min(
    words.length,
    Math.max(1, Math.ceil(progress * words.length)),
  );
  const currentIdx = Math.min(words.length - 1, Math.max(0, activeCount - 1));

  return words.map((word, idx) => {
    const isArabic = word.includes(ARABIC_TERM);
    const isCurrent = idx === currentIdx || idx === currentIdx - 1;
    const isSpoken = idx <= currentIdx;
    const color = isCurrent
      ? "#FDE047"
      : isSpoken
        ? "#FFFFFF"
        : "rgba(255, 255, 255, 0.72)";
    const suffix = idx < words.length - 1 ? " " : "";

    if (isArabic) {
      const parts = word.split(ARABIC_TERM);
      return (
        <React.Fragment key={idx}>
          <span>{parts[0]}</span>
          <span
            style={{
              ...ARABIC_TEXT_STYLE,
              display: "inline-block",
              fontSize: 44,
              fontWeight: FONT_WEIGHTS.bold,
              color,
              paddingLeft: 6,
              paddingRight: 6,
              unicodeBidi: "isolate",
            }}
          >
            {ARABIC_TERM}
          </span>
          <span>{parts.slice(1).join(ARABIC_TERM) + suffix}</span>
        </React.Fragment>
      );
    }

    return (
      <span
        key={idx}
        style={{
          color,
          backgroundColor: isCurrent ? "rgba(253, 224, 71, 0.16)" : "transparent",
          borderRadius: 6,
          padding: isCurrent ? "0 4px" : 0,
        }}
      >
        {word}
        {suffix}
      </span>
    );
  });
};

/**
 * Floating callout label (titik kuning + garis tipis + kotak label putih bersih).
 */
const FloatingCallout: React.FC<{
  label: string;
  sublabel?: string;
  isArabic?: boolean;
  boxTop: number;
  boxLeft?: number;
  boxRight?: number;
  dotX: number;
  dotY: number;
  lineStartX: number;
  lineStartY: number;
  localFrame: number;
}> = ({
  label,
  sublabel,
  isArabic = false,
  boxTop,
  boxLeft,
  boxRight,
  dotX,
  dotY,
  lineStartX,
  lineStartY,
  localFrame,
}) => {
  const { fps } = useVideoConfig();
  if (localFrame < 0) return null;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 180, stiffness: 190, mass: 0.8 },
  });
  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        zIndex: 22,
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <line
          x1={lineStartX}
          y1={lineStartY}
          x2={dotX}
          y2={dotY}
          stroke="#FFFFFF"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <line
          x1={lineStartX}
          y1={lineStartY}
          x2={dotX}
          y2={dotY}
          stroke="#1E293B"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle
          cx={dotX}
          cy={dotY}
          r={11}
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth={3}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          top: boxTop,
          left: boxLeft,
          right: boxRight,
          transform: `scale(${0.86 + pop * 0.14})`,
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          border: "2.5px solid #E2E8F0",
          borderRadius: 18,
          padding: isArabic ? "6px 22px 10px" : "10px 22px",
          boxShadow: "0 12px 28px -12px rgba(15, 23, 42, 0.28)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <span
          style={{
            fontFamily: isArabic ? FONTS.arabic : FONTS.sans,
            fontSize: isArabic ? 42 : 28,
            fontWeight: FONT_WEIGHTS.bold,
            color: isArabic ? WUDU_COLORS.zainab : COLORS.textPrimary,
            ...(isArabic ? ARABIC_TEXT_STYLE : {}),
          }}
        >
          {label}
        </span>
        {sublabel && (
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: 21,
              fontWeight: FONT_WEIGHTS.medium,
              color: COLORS.textSecondary,
            }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Overlay 2D lengkap untuk seluruh 8 adegan (0–7) `WuduIdzar3D`.
 */
export const Wudu3DOverlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isIntro = frame < WUDU_INTRO_FRAMES;
  const outroStart = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES;
  const isOutro = frame >= outroStart;
  const dialogFrame = Math.max(
    0,
    Math.min(WUDU_DIALOG_FRAMES - 1, frame - WUDU_INTRO_FRAMES),
  );

  const currentTurn: DialogTurn =
    WUDU_DIALOG_TURNS.find(
      (turn) => dialogFrame >= turn.fromFrame && dialogFrame < turn.toFrame,
    ) ?? WUDU_DIALOG_TURNS[WUDU_DIALOG_TURNS.length - 1];

  const turnLocal = Math.max(0, dialogFrame - currentTurn.fromFrame);

  const currentSubtitle: SubtitleSegment =
    WUDU_SUBTITLE_SEGMENTS.find(
      (seg) => dialogFrame >= seg.fromFrame && dialogFrame < seg.toFrame,
    ) ?? WUDU_SUBTITLE_SEGMENTS[WUDU_SUBTITLE_SEGMENTS.length - 1];

  const isZainab = currentTurn.speaker === "zainab";
  const speakerAccent = isZainab ? WUDU_COLORS.zainab : WUDU_COLORS.fatimah;
  const speakerLabel = isZainab ? "Zainab" : "Fatimah";

  const subDuration = Math.max(1, currentSubtitle.toFrame - currentSubtitle.fromFrame);
  const subLocal = Math.max(0, dialogFrame - currentSubtitle.fromFrame);
  const subProgress = Math.min(1, subLocal / subDuration);
  const subFadeIn = interpolate(subLocal, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === INTRO HOOK ===
  const introTitleFade = interpolate(frame, [0, 12, 78, 90], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const qPop = spring({
    frame: Math.max(0, frame - 56),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });

  // === ADEGAN 1: Lingkaran sorot putus-putus berkedip di depan telinga Fatimah ===
  const showTurn1Circle = !isIntro && !isOutro && currentTurn.id === 1;
  const turn1Pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  // === ADEGAN 2 + transisi awal Adegan 3: Balon pikiran Fatimah ===
  const isThoughtBubbleVisible =
    !isIntro &&
    !isOutro &&
    (currentTurn.id === 2 || (currentTurn.id === 3 && turnLocal < 28));
  const thoughtBubbleCrossed = currentTurn.id === 3;
  const thoughtBubbleOpacity = thoughtBubbleCrossed
    ? interpolate(turnLocal, [0, 18, 28], [1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(turnLocal, [0, 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  // === ADEGAN 3: Bedah batas wajah (callout berurutan + cap ✅ Termasuk Wajah + Kartu 1) ===
  const isScene3 = !isIntro && !isOutro && currentTurn.id === 3;
  const s3StampLocal = turnLocal - 275;
  const s3StampPop = spring({
    frame: Math.max(0, s3StampLocal),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.8 },
  });

  // === ADEGAN 4: Zoom makro rambut tebal -> label "Cukup luarnya?" ===
  const isScene4Macro = !isIntro && !isOutro && currentTurn.id === 4 && turnLocal >= 65;

  // === ADEGAN 5: Cross-section penampang kulit & rambut ===
  const isScene5 = !isIntro && !isOutro && currentTurn.id === 5;
  const showS5WrongStamp = isScene5 && turnLocal < 46;
  const s5OkLocal = turnLocal - 108;
  const s5OkPop = spring({
    frame: Math.max(0, s5OkLocal),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.8 },
  });

  // === ADEGAN 6: Bohlam & "CLING!" ===
  const isScene6 = !isIntro && !isOutro && currentTurn.id === 6;
  const clingPop = spring({
    frame: Math.max(0, turnLocal - 6),
    fps,
    config: { damping: 13, stiffness: 220, mass: 0.7 },
  });
  const clingFade = interpolate(turnLocal, [6, 12, 54, 68], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === OUTRO ===
  const outroLocal = Math.max(0, frame - outroStart);
  const outroFadeIn = interpolate(outroLocal, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroRise = spring({
    frame: outroLocal,
    fps,
    config: { damping: 190, stiffness: 110, mass: 1 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: FONTS.sans,
      }}
    >
      {/* === ADEGAN 0: Judul tipis + Ikon "?" menyembul di atas Zainab === */}
      {isIntro && (
        <>
          <div
            style={{
              position: "absolute",
              top: SAFE_ZONE.top,
              left: SAFE_ZONE.left,
              right: SAFE_ZONE.right,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              opacity: introTitleFade,
            }}
          >
            <div
              style={{
                padding: "9px 26px",
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.92)",
                border: "2px solid #7DD3FC",
                fontSize: 25,
                fontWeight: FONT_WEIGHTS.semibold,
                color: WUDU_COLORS.water,
              }}
            >
              Fikih Wudu • Mazhab Syafi&apos;i
            </div>
            <h1
              style={{
                margin: 0,
                textAlign: "center",
                fontSize: 56,
                fontWeight: FONT_WEIGHTS.bold,
                lineHeight: 1.18,
                color: COLORS.textPrimary,
                textShadow: "0 2px 16px rgba(255,255,255,0.95)",
                maxWidth: 840,
              }}
            >
              Wudu &amp; Rambut Ati-Ati (&#39;Idzar)
            </h1>
          </div>

          {frame >= 56 && (
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 255,
                transform: `scale(${qPop}) rotate(-8deg)`,
                backgroundColor: "#FDE047",
                border: "4px solid #1E293B",
                boxShadow: "5px 5px 0px #1E293B",
                borderRadius: 999,
                width: 82,
                height: 82,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 54,
                fontWeight: 900,
                color: "#1E293B",
              }}
            >
              ?
            </div>
          )}
        </>
      )}

      {/* === HEADER TIPIS DIALOG (Adegan 1–6) === */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: "absolute",
            top: 86,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            zIndex: 24,
          }}
        >
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.9)",
              border: "2px solid #E2E8F0",
              fontSize: 23,
              fontWeight: FONT_WEIGHTS.bold,
              color: COLORS.textPrimary,
            }}
          >
            Wudu &amp; &#39;Idzar 3D
          </div>
          <div
            style={{
              padding: "8px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(15,23,42,0.76)",
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: FONT_WEIGHTS.bold,
              color: "#FFFFFF",
            }}
          >
            0{currentTurn.id} / 06
          </div>
        </div>
      )}

      {/* === ADEGAN 1: Lingkaran sorot putus-putus berkedip di area depan telinga Fatimah === */}
      {showTurn1Circle && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, zIndex: 18 }}
        >
          <circle
            cx={672}
            cy={796}
            r={52 + turn1Pulse * 8}
            fill="rgba(250, 204, 21, 0.14)"
            stroke="#F59E0B"
            strokeWidth={6}
            strokeDasharray="14 10"
            opacity={0.78 + turn1Pulse * 0.22}
          />
        </svg>
      )}

      {/* === ADEGAN 2: Balon pikiran Fatimah (+ coret ❌ di awal Adegan 3) === */}
      {isThoughtBubbleVisible && (
        <div
          style={{
            position: "absolute",
            top: 290,
            left: SAFE_ZONE.left,
            width: 470,
            opacity: thoughtBubbleOpacity,
            zIndex: 25,
          }}
        >
          <div
            style={{
              position: "relative",
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              border: "3.5px solid #CBD5E1",
              borderRadius: 34,
              padding: "20px 24px",
              boxShadow: "0 16px 36px -14px rgba(15, 23, 42, 0.25)",
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            {/* Sketsa kepala mini */}
            <svg width={104} height={104} viewBox="0 0 104 104">
              <circle cx={52} cy={52} r={42} fill="#F4E2D0" stroke="#8C6D56" strokeWidth={3} />
              <path
                d="M 18 46 Q 52 10 86 46 L 86 24 Q 52 -4 18 24 Z"
                fill="#4B3A2F"
              />
              {/* Area rambut depan telinga yang salah disangka rambut kepala */}
              <rect x={64} y={40} width={14} height={32} rx={7} fill="#F59E0B" opacity={0.8} />
              <circle cx={38} cy={50} r={4} fill="#4B3A2F" />
              <path d="M 30 68 Q 40 74 50 68" fill="none" stroke="#8C6D56" strokeWidth={3} strokeLinecap="round" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 22, color: COLORS.textSecondary, fontWeight: 600 }}>
                Kira-kira:
              </span>
              <span style={{ fontSize: 27, color: COLORS.textPrimary, fontWeight: 800, lineHeight: 1.25 }}>
                Rambut Kepala (Cukup Diusap)
              </span>
            </div>

            {/* Coretan silang merah ❌ saat transisi Adegan 3 */}
            {thoughtBubbleCrossed && (
              <div
                style={{
                  position: "absolute",
                  inset: -8,
                  borderRadius: 36,
                  backgroundColor: "rgba(239, 68, 68, 0.14)",
                  border: "6px solid #EF4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 96,
                  fontWeight: 900,
                }}
              >
                ❌
              </div>
            )}
          </div>
          {/* Ekor balon pikiran bulat kecil */}
          <div style={{ display: "flex", gap: 10, marginLeft: 320, marginTop: 8 }}>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                backgroundColor: "#FFFFFF",
                border: "3px solid #CBD5E1",
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: "#FFFFFF",
                border: "2.5px solid #CBD5E1",
                marginTop: 14,
              }}
            />
          </div>
        </div>
      )}

      {/* === ADEGAN 3: Bedah Anatomi 3D (Kepala vs 'Idzar + Daun Telinga + Area Putih + cap ✅) === */}
      {isScene3 && (
        <>
          <FloatingCallout
            label="Kepala"
            sublabel="Rambut kepala (cukup diusap)"
            boxTop={392}
            boxLeft={52}
            lineStartX={355}
            lineStartY={436}
            dotX={538}
            dotY={500}
            localFrame={turnLocal - 8}
          />
          <FloatingCallout
            label="Daun Telinga"
            sublabel="Patokan batas"
            boxTop={440}
            boxRight={52}
            lineStartX={880}
            lineStartY={535}
            dotX={805}
            dotY={940}
            localFrame={turnLocal - 12}
          />
          <FloatingCallout
            label="الْعِذَارُ"
            sublabel="Rambut sejajar telinga (wajib dibasuh)"
            isArabic
            boxTop={610}
            boxLeft={44}
            lineStartX={280}
            lineStartY={720}
            dotX={505}
            dotY={910}
            localFrame={turnLocal - 95}
          />
          <FloatingCallout
            label="Area Putih"
            sublabel="Celah antara 'idzar & telinga"
            boxTop={1210}
            boxRight={52}
            lineStartX={760}
            lineStartY={1210}
            dotX={645}
            dotY={1085}
            localFrame={turnLocal - 195}
          />

          {s3StampLocal >= 0 && (
            <div
              style={{
                position: "absolute",
                top: 1225,
                left: SAFE_ZONE.left,
                transform: `scale(${s3StampPop}) rotate(-3deg)`,
                backgroundColor: "#ECFDF5",
                border: "4px solid #10B981",
                boxShadow: "0 12px 26px -10px rgba(16, 185, 129, 0.45)",
                borderRadius: 20,
                padding: "10px 24px",
                fontSize: 28,
                fontWeight: 800,
                color: "#047857",
                zIndex: 26,
              }}
            >
              ✅ &#39;Idzar = Termasuk Wajah
            </div>
          )}

          {/* Kartu Rujukan 1 di bagian atas agar model wajah tengah tetap terlihat jelas */}
          <div
            style={{
              position: "absolute",
              top: 158,
              left: SAFE_ZONE.left,
              right: SAFE_ZONE.right,
              zIndex: 24,
              opacity: interpolate(turnLocal, [30, 48], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <KitabReferenceCard item={WUDU_KITAB_REFS.nihayah} emphasized compact />
          </div>
        </>
      )}

      {/* === ADEGAN 4: Zoom makro rambut tebal -> label "Cukup luarnya?" === */}
      {isScene4Macro && (
        <div
          style={{
            position: "absolute",
            top: 410,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#FEF3C7",
            border: "3.5px solid #F59E0B",
            borderRadius: 999,
            padding: "12px 30px",
            fontSize: 34,
            fontWeight: 800,
            color: "#92400E",
            boxShadow: "0 12px 26px -10px rgba(245, 158, 11, 0.4)",
            zIndex: 24,
          }}
        >
          Cukup luarnya?
        </div>
      )}

      {/* === ADEGAN 5: Cross-Section (❌ luar saja -> ✅ Luar & Dalam + Khusus Perempuan + Kartu 2) === */}
      {isScene5 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 158,
              left: SAFE_ZONE.left,
              right: SAFE_ZONE.right,
              zIndex: 24,
              opacity: interpolate(turnLocal, [18, 36], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <KitabReferenceCard item={WUDU_KITAB_REFS.mughni} emphasized compact />
          </div>

          {showS5WrongStamp && (
            <div
              style={{
                position: "absolute",
                top: 660,
                left: "50%",
                transform: "translateX(-50%) rotate(-6deg)",
                backgroundColor: "#FEF2F2",
                border: "5px solid #EF4444",
                borderRadius: 24,
                padding: "14px 34px",
                fontSize: 40,
                fontWeight: 900,
                color: "#B91C1C",
                zIndex: 26,
              }}
            >
              ❌ Tidak Cukup
            </div>
          )}

          {s5OkLocal >= 0 && (
            <div
              style={{
                position: "absolute",
                top: 440,
                left: SAFE_ZONE.left,
                right: SAFE_ZONE.right,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `scale(${0.9 + s5OkPop * 0.1})`,
                zIndex: 26,
              }}
            >
              <div
                style={{
                  backgroundColor: "#ECFDF5",
                  border: "4px solid #10B981",
                  borderRadius: 20,
                  padding: "10px 26px",
                  fontSize: 32,
                  fontWeight: 800,
                  color: "#047857",
                }}
              >
                ✅ Luar &amp; Dalam
              </div>
              <div
                style={{
                  backgroundColor: "#FEF3C7",
                  border: "3px solid #F59E0B",
                  borderRadius: 999,
                  padding: "10px 22px",
                  fontSize: 25,
                  fontWeight: 700,
                  color: "#92400E",
                }}
              >
                Khusus Perempuan
              </div>
            </div>
          )}
        </>
      )}

      {/* === ADEGAN 6: Bohlam menyala & "CLING!" di atas kepala Fatimah === */}
      {isScene6 && clingFade > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 390,
            right: 170,
            opacity: clingFade,
            transform: `scale(${clingPop}) rotate(6deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            zIndex: 28,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              backgroundColor: "#FEF08A",
              border: "4px solid #EAB308",
              boxShadow: "0 0 36px rgba(250, 204, 21, 0.85)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
            }}
          >
            💡
          </div>
          <div
            style={{
              padding: "6px 20px",
              borderRadius: 16,
              backgroundColor: "#99F6E4",
              border: "3.5px solid #0F766E",
              fontSize: 34,
              fontWeight: 900,
              color: "#0F766E",
            }}
          >
            CLING!
          </div>
        </div>
      )}

      {/* === SUBTITLE DINAMIS HIGHLIGHT KUNING (Adegan 1–6) === */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: "absolute",
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            bottom: SAFE_ZONE.bottom,
            zIndex: 30,
            opacity: subFadeIn,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.84)",
              backdropFilter: "blur(8px)",
              borderRadius: 24,
              border: "2px solid rgba(255, 255, 255, 0.16)",
              padding: "16px 26px 20px",
              boxShadow: "0 16px 36px -14px rgba(15, 23, 42, 0.45)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                padding: "3px 16px",
                borderRadius: 999,
                backgroundColor: speakerAccent,
                fontSize: 22,
                fontWeight: FONT_WEIGHTS.bold,
                color: "#FFFFFF",
              }}
            >
              {speakerLabel}
            </div>
            <p
              style={{
                margin: 0,
                textAlign: "center",
                fontSize: 36,
                fontWeight: FONT_WEIGHTS.bold,
                lineHeight: 1.38,
                color: "#FFFFFF",
                maxWidth: 860,
              }}
            >
              {renderHighlightedSubtitle(currentSubtitle.text, subProgress)}
            </p>
          </div>
        </div>
      )}

      {/* === ADEGAN 7: OUTRO (90 frame terakhir) === */}
      {isOutro && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingLeft: SAFE_ZONE.left,
            paddingRight: SAFE_ZONE.right,
            backgroundColor: `rgba(247, 240, 227, ${outroFadeIn * 0.62})`,
            opacity: outroFadeIn,
            transform: `translateY(${(1 - outroRise) * 24}px)`,
            gap: 22,
            zIndex: 35,
          }}
        >
          <div
            style={{
              ...ARABIC_TEXT_STYLE,
              fontSize: 56,
              fontWeight: FONT_WEIGHTS.bold,
              color: WUDU_COLORS.zainab,
            }}
          >
            الْعِذَارُ
          </div>
          <h2
            style={{
              margin: 0,
              textAlign: "center",
              fontSize: 58,
              fontWeight: FONT_WEIGHTS.bold,
              lineHeight: 1.2,
              color: COLORS.textPrimary,
              maxWidth: 780,
            }}
          >
            Terima kasih sudah menonton
          </h2>
          <p
            style={{
              margin: 0,
              textAlign: "center",
              fontSize: 34,
              fontStyle: "italic",
              fontWeight: FONT_WEIGHTS.medium,
              color: COLORS.textSecondary,
            }}
          >
            Semoga bermanfaat
          </p>
        </div>
      )}
    </div>
  );
};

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
  WUDU_OUTRO_FRAMES,
  WUDU_SUBTITLE_SEGMENTS,
} from "../../config/wuduIdzar";
import { KitabReferenceCard } from "../wudu/KitabReferenceCard";

const ARABIC_TERM = "الْعِذَارُ";

/**
 * Merender teks subtitle dengan:
 * - Highlight kuning (#FDE047) pada kata/frasa yang sedang diucapkan.
 * - Font Amiri (RTL, lineHeight 1.9, letterSpacing 0) untuk lafadz الْعِذَارُ.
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
  // Highlight 1–2 kata yang sedang aktif agar terasa dinamis seperti video short modern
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
 * Popup efek suara bergaya komik ("BYUR!", "KLIK!", "CLING!").
 */
const ComicSfxBadge: React.FC<{
  text: string;
  localFrame: number;
  duration: number;
  top: number;
  left?: number;
  right?: number;
  rotate?: number;
  bgColor: string;
  textColor?: string;
}> = ({
  text,
  localFrame,
  duration,
  top,
  left,
  right,
  rotate = -8,
  bgColor,
  textColor = "#1E293B",
}) => {
  const { fps } = useVideoConfig();
  if (localFrame < 0 || localFrame > duration) {
    return null;
  }
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });
  const fadeOut = interpolate(localFrame, [duration - 10, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        right,
        zIndex: 30,
        opacity: fadeOut,
        transform: `scale(${pop}) rotate(${rotate}deg)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "12px 26px",
          borderRadius: 20,
          backgroundColor: bgColor,
          border: "4px solid #1E293B",
          boxShadow: "6px 6px 0px #1E293B",
          fontFamily: FONTS.sans,
          fontSize: 44,
          fontWeight: 900,
          letterSpacing: "0.03em",
          color: textColor,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * Floating callout label (titik kuning kecil + garis tipis + kotak putih bersih)
 * menunjuk langsung ke bagian kepala/wajah 3D saat zoom penjelasan 'idzar.
 */
const FloatingCallout: React.FC<{
  label: string;
  isArabic?: boolean;
  boxTop: number;
  boxLeft?: number;
  boxRight?: number;
  dotX: number;
  dotY: number;
  lineStartX: number;
  lineStartY: number;
  opacity: number;
}> = ({
  label,
  isArabic = false,
  boxTop,
  boxLeft,
  boxRight,
  dotX,
  dotY,
  lineStartX,
  lineStartY,
  opacity,
}) => {
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        zIndex: 18,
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
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={lineStartX}
          y1={lineStartY}
          x2={dotX}
          y2={dotY}
          stroke="#1E293B"
          strokeWidth={2}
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
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          border: "2.5px solid #E2E8F0",
          borderRadius: 16,
          padding: isArabic ? "4px 22px" : "10px 22px",
          boxShadow: "0 10px 24px -10px rgba(15, 23, 42, 0.25)",
          fontFamily: isArabic ? FONTS.arabic : FONTS.sans,
          fontSize: isArabic ? 40 : 28,
          fontWeight: FONT_WEIGHTS.bold,
          color: isArabic ? WUDU_COLORS.zainab : COLORS.textPrimary,
          ...(isArabic ? ARABIC_TEXT_STYLE : {}),
        }}
      >
        {label}
      </div>
    </div>
  );
};

/**
 * Seluruh overlay 2D di atas `<ThreeCanvas>` untuk komposisi `WuduIdzar3D`:
 * - Judul intro (0–90 frame)
 * - Efek teks komik ("BYUR!", "KLIK!", "CLING!")
 * - Floating callout label pada model kepala 3D (giliran 3 & 5)
 * - Kartu ibarat kitab asli (Amiri, RTL, lineHeight 1.9, letterSpacing 0)
 * - Subtitle dinamis dengan highlight kata kuning di area aman bawah
 * - Layar outro (90 frame terakhir)
 */
export const Wudu3DOverlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isIntro = frame < WUDU_INTRO_FRAMES;
  const outroStart = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES;
  const isOutro = frame >= outroStart;
  const dialogFrame = Math.max(0, Math.min(WUDU_DIALOG_FRAMES - 1, frame - WUDU_INTRO_FRAMES));

  const currentTurn: DialogTurn =
    WUDU_DIALOG_TURNS.find(
      (turn) => dialogFrame >= turn.fromFrame && dialogFrame < turn.toFrame,
    ) ?? WUDU_DIALOG_TURNS[WUDU_DIALOG_TURNS.length - 1];

  const currentSubtitle: SubtitleSegment =
    WUDU_SUBTITLE_SEGMENTS.find(
      (seg) => dialogFrame >= seg.fromFrame && dialogFrame < seg.toFrame,
    ) ?? WUDU_SUBTITLE_SEGMENTS[WUDU_SUBTITLE_SEGMENTS.length - 1];

  const isZainab = currentTurn.speaker === "zainab";
  const speakerAccent = isZainab ? WUDU_COLORS.zainab : WUDU_COLORS.fatimah;
  const speakerLabel = isZainab ? "Zainab" : "Fatimah";

  // === INTRO ===
  const introEnter = spring({
    frame,
    fps,
    config: { damping: 180, stiffness: 130, mass: 0.9 },
  });
  const introFadeOut = interpolate(frame, [78, 90], [1, 0], {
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

  // === CALLOUT LABELS (giliran 3 & 5) ===
  const showHeadCallouts = !isIntro && !isOutro && (currentTurn.id === 3 || currentTurn.id === 5);
  const calloutFade = showHeadCallouts
    ? interpolate(
        dialogFrame - currentTurn.fromFrame,
        [8, 22],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  // === SUBTITLE PROGRESS ===
  const subDuration = Math.max(1, currentSubtitle.toFrame - currentSubtitle.fromFrame);
  const subLocal = Math.max(0, dialogFrame - currentSubtitle.fromFrame);
  const subProgress = Math.min(1, subLocal / subDuration);
  const subFadeIn = interpolate(subLocal, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
      {/* === 1. EFEK SUARA KOMIK === */}
      {/* BYUR! saat air keran mengalir di intro */}
      <ComicSfxBadge
        text="BYUR!"
        localFrame={frame - 14}
        duration={54}
        top={560}
        left={74}
        rotate={-10}
        bgColor="#7DD3FC"
        textColor="#0C4A6E"
      />
      {/* KLIK! / ! saat Fatimah kaget / bertanya di awal giliran 4 */}
      <ComicSfxBadge
        text="KLIK!"
        localFrame={dialogFrame - 843}
        duration={48}
        top={310}
        right={86}
        rotate={8}
        bgColor="#FDE047"
        textColor="#1E293B"
      />
      {/* CLING! saat Fatimah paham di giliran 6 */}
      <ComicSfxBadge
        text="CLING!"
        localFrame={dialogFrame - 1351}
        duration={58}
        top={320}
        right={82}
        rotate={6}
        bgColor="#99F6E4"
        textColor="#0F766E"
      />

      {/* === 2. INTRO OVERLAY (0–90 frame) === */}
      {isIntro && (
        <div
          style={{
            position: "absolute",
            top: SAFE_ZONE.top,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            opacity: introEnter * introFadeOut,
            transform: `translateY(${(1 - introEnter) * -18}px)`,
          }}
        >
          <div
            style={{
              padding: "10px 28px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              border: "2px solid #7DD3FC",
              fontSize: 26,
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
              fontSize: 60,
              fontWeight: FONT_WEIGHTS.bold,
              lineHeight: 1.18,
              color: COLORS.textPrimary,
              textShadow: "0 2px 16px rgba(255,255,255,0.92)",
              maxWidth: 840,
            }}
          >
            Wudu &amp; Rambut Ati-Ati (&#39;Idzar)
          </h1>
          <div
            style={{
              ...ARABIC_TEXT_STYLE,
              fontSize: 54,
              fontWeight: FONT_WEIGHTS.bold,
              color: WUDU_COLORS.zainab,
              textShadow: "0 2px 14px rgba(255,255,255,0.92)",
            }}
          >
            الْعِذَارُ
          </div>
        </div>
      )}

      {/* === 3. HEADER TIPIS DIALOG === */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: "absolute",
            top: 90,
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.88)",
              border: "2px solid rgba(226,232,240,0.9)",
              fontSize: 24,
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
              backgroundColor: "rgba(15,23,42,0.72)",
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

      {/* === 4. FLOATING CALLOUT LABELS (model kepala 3D pada giliran 3 & 5) === */}
      <FloatingCallout
        label="الْعِذَارُ"
        isArabic
        boxTop={430}
        boxLeft={66}
        lineStartX={255}
        lineStartY={475}
        dotX={496}
        dotY={640}
        opacity={calloutFade}
      />
      <FloatingCallout
        label="Area putih"
        boxTop={420}
        boxRight={66}
        lineStartX={810}
        lineStartY={454}
        dotX={585}
        dotY={635}
        opacity={calloutFade}
      />
      <FloatingCallout
        label="Batas wajah"
        boxTop={795}
        boxLeft={66}
        lineStartX={268}
        lineStartY={826}
        dotX={442}
        dotY={742}
        opacity={calloutFade}
      />

      {/* === 5. KARTU IBARAT KITAB ASLI (giliran 3 & 5, Amiri RTL diperbesar) === */}
      {!isIntro && !isOutro && (currentTurn.id === 3 || currentTurn.id === 5) && (
        <div
          style={{
            position: "absolute",
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            bottom: 392,
            zIndex: 20,
          }}
        >
          {currentTurn.id === 3 ? (
            <KitabReferenceCard item={WUDU_KITAB_REFS.nihayah} emphasized />
          ) : (
            <KitabReferenceCard item={WUDU_KITAB_REFS.mughni} emphasized />
          )}
        </div>
      )}

      {/* === 6. SUBTITLE DINAMIS HIGHLIGHT KUNING (kotak gelap semi-transparan di area aman bawah) === */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: "absolute",
            left: SAFE_ZONE.left,
            right: SAFE_ZONE.right,
            bottom: SAFE_ZONE.bottom,
            zIndex: 25,
            opacity: subFadeIn,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.82)",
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
            {/* Label kecil nama pembicara aktif */}
            <div
              style={{
                padding: "3px 16px",
                borderRadius: 999,
                backgroundColor: speakerAccent,
                fontSize: 22,
                fontWeight: FONT_WEIGHTS.bold,
                color: "#FFFFFF",
                letterSpacing: "0.02em",
              }}
            >
              {speakerLabel}
            </div>

            {/* Teks putih tebal dengan kata/frasa aktif di-highlight kuning */}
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

      {/* === 7. OUTRO OVERLAY (90 frame terakhir) === */}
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
            backgroundColor: `rgba(247, 240, 227, ${outroFadeIn * 0.56})`,
            opacity: outroFadeIn,
            transform: `translateY(${(1 - outroRise) * 24}px)`,
            gap: 20,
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
              fontSize: 56,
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
          <div
            style={{
              marginTop: 8,
              padding: "10px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.88)",
              border: "2px solid #E2E8F0",
              fontSize: 24,
              color: COLORS.textSecondary,
              fontWeight: FONT_WEIGHTS.medium,
            }}
          >
            Durasi {WUDU_OUTRO_FRAMES / 30}s Penutup • Fikih Wudu
          </div>
        </div>
      )}
    </div>
  );
};

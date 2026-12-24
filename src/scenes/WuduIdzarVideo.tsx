import React from "react";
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
import { ARABIC_TEXT_STYLE, COLORS, FONTS, FONT_WEIGHTS } from "../config/theme";
import {
  DialogTurn,
  WUDU_COLORS,
  WUDU_DIALOG_FRAMES,
  WUDU_DIALOG_TURNS,
  WUDU_INTRO_FRAMES,
  WUDU_KITAB_REFS,
  WUDU_TOTAL_FRAMES,
} from "../config/wuduIdzar";
import { IdzarFaceDiagram } from "../components/wudu/IdzarFaceDiagram";
import { KitabReferenceCard } from "../components/wudu/KitabReferenceCard";
import { SpeakerBadge } from "../components/wudu/SpeakerBadge";
import { WuduIntroIllustration } from "../components/wudu/WuduIntroIllustration";
import { WuduPaperBackground } from "../components/wudu/WuduPaperBackground";

const ARABIC_TERM = "الْعِذَارُ";

/**
 * Merender teks dialog dengan lafadz Arab الْعِذَارُ menggunakan font Amiri RTL.
 */
const renderDialogText = (text: string, accentColor: string): React.ReactNode => {
  const parts = text.split(ARABIC_TERM);
  if (parts.length === 1) {
    return text;
  }

  return parts.map((part, idx) => (
    <React.Fragment key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <span
          style={{
            ...ARABIC_TEXT_STYLE,
            display: "inline-block",
            fontSize: 44,
            fontWeight: FONT_WEIGHTS.bold,
            color: accentColor,
            paddingLeft: 8,
            paddingRight: 8,
            unicodeBidi: "isolate",
          }}
        >
          {ARABIC_TERM}
        </span>
      )}
    </React.Fragment>
  ));
};

/**
 * Adegan Pembuka (0–90 frame / 3 detik) tanpa suara dialog.
 * Menampilkan judul singkat dan ilustrasi SVG Fatimah berwudu sementara Zainab memperhatikan.
 */
const WuduIntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 120, mass: 1 },
  });

  const sceneFadeOut = interpolate(frame, [78, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <WuduPaperBackground>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: sceneFadeOut,
          gap: 28,
        }}
      >
        {/* Header / Kategori */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
            marginTop: 32,
            transform: `translateY(${(1 - titleEnter) * -18}px)`,
            opacity: titleEnter,
          }}
        >
          <div
            style={{
              padding: "10px 28px",
              borderRadius: 999,
              backgroundColor: WUDU_COLORS.waterSoft,
              border: `2px solid #7DD3FC`,
              fontSize: 28,
              fontWeight: FONT_WEIGHTS.semibold,
              color: WUDU_COLORS.water,
              letterSpacing: "0.02em",
            }}
          >
            Fikih Wudu • Mazhab Syafi'i
          </div>

          <h1
            style={{
              margin: 0,
              textAlign: "center",
              fontSize: 64,
              fontWeight: FONT_WEIGHTS.bold,
              lineHeight: 1.18,
              color: COLORS.textPrimary,
              maxWidth: 860,
            }}
          >
            Wudu &amp; Rambut Ati-Ati (&#39;Idzar)
          </h1>

          <div
            style={{
              ...ARABIC_TEXT_STYLE,
              fontSize: 52,
              fontWeight: FONT_WEIGHTS.bold,
              color: WUDU_COLORS.zainab,
            }}
          >
            الْعِذَارُ
          </div>
        </div>

        {/* Ilustrasi SVG minimalis */}
        <WuduIntroIllustration />

        {/* Catatan singkat bawah */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "16px 32px",
            borderRadius: 999,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.borderLight}`,
            fontSize: 28,
            fontWeight: FONT_WEIGHTS.medium,
            color: COLORS.textSecondary,
            marginBottom: 16,
          }}
        >
          <span style={{ color: WUDU_COLORS.zainab, fontWeight: 700 }}>
            Zainab
          </span>
          <span>&amp;</span>
          <span style={{ color: WUDU_COLORS.fatimah, fontWeight: 700 }}>
            Fatimah
          </span>
        </div>
      </div>
    </WuduPaperBackground>
  );
};

/**
 * Konten utama dialog (frame 0–1455 relatif terhadap <Sequence from={90}>).
 */
const WuduDialogContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentTurn: DialogTurn =
    WUDU_DIALOG_TURNS.find(
      (turn) => frame >= turn.fromFrame && frame < turn.toFrame,
    ) ?? WUDU_DIALOG_TURNS[WUDU_DIALOG_TURNS.length - 1];

  const turnLocalFrame = Math.max(0, frame - currentTurn.fromFrame);
  const turnEnter = spring({
    frame: turnLocalFrame,
    fps,
    config: { damping: 200, stiffness: 150, mass: 0.9 },
  });

  const isZainabActive = currentTurn.speaker === "zainab";
  const activeColor = isZainabActive
    ? WUDU_COLORS.zainab
    : WUDU_COLORS.fatimah;
  const activeSoftBg = isZainabActive
    ? WUDU_COLORS.zainabSoft
    : WUDU_COLORS.fatimahSoft;
  const activeBorder = isZainabActive
    ? WUDU_COLORS.zainabBorder
    : WUDU_COLORS.fatimahBorder;

  const progress = Math.min(
    1,
    Math.max(0, (frame + WUDU_INTRO_FRAMES) / WUDU_TOTAL_FRAMES),
  );

  const showNihayah = currentTurn.showRefs.includes("nihayah");
  const showMughni = currentTurn.showRefs.includes("mughni");

  return (
    <WuduPaperBackground>
      <Audio src={staticFile("audio/voiceover.wav")} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 28,
        }}
      >
        {/* Header & progress bar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <span
              style={{
                fontSize: 32,
                fontWeight: FONT_WEIGHTS.bold,
                color: COLORS.textPrimary,
              }}
            >
              Wudu &amp; Rambut Ati-Ati
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 26,
                fontWeight: FONT_WEIGHTS.semibold,
                color: activeColor,
              }}
            >
              0{currentTurn.id} / 06
            </span>
          </div>

          <div
            style={{
              width: "100%",
              height: 8,
              borderRadius: 999,
              backgroundColor: COLORS.surfaceSubtle,
              border: `1px solid ${COLORS.borderLight}`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: "100%",
                borderRadius: 999,
                backgroundColor: activeColor,
              }}
            />
          </div>

          {/* 2 Badge Pembicara: Zainab & Fatimah */}
          <div style={{ display: "flex", gap: 20, width: "100%" }}>
            <SpeakerBadge
              speaker="zainab"
              label="Zainab"
              roleLabel="Penjelas"
              active={isZainabActive}
            />
            <SpeakerBadge
              speaker="fatimah"
              label="Fatimah"
              roleLabel="Penanya"
              active={!isZainabActive}
            />
          </div>
        </div>

        {/* Diagram siluet wajah samping SVG */}
        <IdzarFaceDiagram mode={currentTurn.diagramMode} />

        {/* Kartu subtitle dialog aktif */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 28,
            border: `3px solid ${activeBorder}`,
            borderTop: `10px solid ${activeColor}`,
            padding: "28px 34px",
            boxSizing: "border-box",
            boxShadow: `0 16px 36px -18px ${activeColor}40`,
            opacity: interpolate(turnEnter, [0, 1], [0.25, 1]),
            transform: `translateY(${(1 - turnEnter) * 16}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                padding: "6px 18px",
                borderRadius: 999,
                backgroundColor: activeSoftBg,
                fontSize: 24,
                fontWeight: FONT_WEIGHTS.bold,
                color: activeColor,
              }}
            >
              {isZainabActive ? "Zainab" : "Fatimah"}
            </span>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 38,
              fontWeight: FONT_WEIGHTS.medium,
              lineHeight: 1.42,
              color: COLORS.textPrimary,
            }}
          >
            {renderDialogText(currentTurn.text, activeColor)}
          </p>
        </div>

        {/* Kartu rujukan kitab ringkas */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            minHeight: 185,
            justifyContent: "flex-end",
          }}
        >
          {showNihayah && (
            <KitabReferenceCard
              item={WUDU_KITAB_REFS.nihayah}
              emphasized={currentTurn.id === 3}
            />
          )}
          {showMughni && (
            <KitabReferenceCard
              item={WUDU_KITAB_REFS.mughni}
              emphasized={currentTurn.id === 5}
            />
          )}
        </div>
      </div>
    </WuduPaperBackground>
  );
};

/**
 * Komposisi lengkap "WuduIdzar" (51.50 detik / 1545 frame @ 30 fps, 1080×1920).
 * - Frame 0–90: Intro tanpa suara dialog, dengan efek gemericik air keran lembut.
 * - Frame 90–1545: Audio dialog public/audio/voiceover.wav + diagram & rujukan.
 */
export const WuduIdzarVideo: React.FC = () => {
  const waterVolume = (frame: number): number => {
    if (frame <= 85) {
      return 0.35;
    }
    if (frame <= 90) {
      return interpolate(frame, [85, 90], [0.35, 0.08], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (frame <= 150) {
      return interpolate(frame, [90, 150], [0.08, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    return 0;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      {/* Efek suara gemericik air keran lembut mulai frame 0 */}
      <Audio
        src={staticFile("audio/air-wudu.wav")}
        volume={waterVolume}
        endAt={150}
      />

      {/* Adegan pembuka 0–90 frame (3 detik) */}
      <Sequence
        name="Intro WuduIdzar"
        from={0}
        durationInFrames={WUDU_INTRO_FRAMES}
      >
        <WuduIntroScene />
      </Sequence>

      {/* Dialog utama mulai frame 90 */}
      <Sequence
        name="Dialog Zainab & Fatimah"
        from={WUDU_INTRO_FRAMES}
        durationInFrames={WUDU_DIALOG_FRAMES}
      >
        <WuduDialogContent />
      </Sequence>
    </AbsoluteFill>
  );
};

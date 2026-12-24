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
  SubtitleSegment,
  WUDU_COLORS,
  WUDU_DIALOG_FRAMES,
  WUDU_DIALOG_TURNS,
  WUDU_INTRO_FRAMES,
  WUDU_KITAB_REFS,
  WUDU_OUTRO_FRAMES,
  WUDU_SUBTITLE_SEGMENTS,
  WUDU_TOTAL_FRAMES,
} from "../config/wuduIdzar";
import { AnimatedSpeakerCharacters } from "../components/wudu/AnimatedSpeakerCharacters";
import { DynamicSubtitle } from "../components/wudu/DynamicSubtitle";
import { IdzarFaceDiagram } from "../components/wudu/IdzarFaceDiagram";
import { KitabReferenceCard } from "../components/wudu/KitabReferenceCard";
import { SpeakerBadge } from "../components/wudu/SpeakerBadge";
import { WuduIntroIllustration } from "../components/wudu/WuduIntroIllustration";
import { WuduPaperBackground } from "../components/wudu/WuduPaperBackground";

/**
 * Adegan Pembuka (0–90 frame / 3 detik) tanpa suara dialog.
 * Menampilkan judul "Wudu & Rambut Ati-Ati ('Idzar)" dan ilustrasi SVG
 * Fatimah berwudu sementara Zainab memperhatikan dari samping.
 */
const WuduIntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 130, mass: 0.9 },
  });

  // Transisi keluar cepat & rapat agar tidak sempat tampak layar putih kosong
  const sceneFadeOut = interpolate(frame, [82, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneScaleOut = interpolate(frame, [82, 90], [1, 0.985], {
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
          transform: `scale(${sceneScaleOut})`,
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
            Fikih Wudu • Mazhab Syafi&apos;i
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
 * Konten utama dialog (frame 0–1538 relatif terhadap <Sequence from={90}>).
 * Urutan visual atas ke bawah (tidak bertabrakan di dalam safe zone 1600px):
 * 1. Header + progress bar + 2 Badge Pembicara (Zainab & Fatimah)
 * 2. Animasi Karakter SVG Bergantian (Zainab & Fatimah)
 * 3. Diagram Siluet Wajah Samping SVG ('Idzar & Area Putih)
 * 4. Kartu Ibarat Kitab Asli (Amiri RTL, ukuran diperbesar)
 * 5. Subtitle Dinamis (maks 2 baris, di atas batas UI Reels/TikTok)
 */
const WuduDialogContent: React.FC = () => {
  const frame = useCurrentFrame();

  const currentTurn: DialogTurn =
    WUDU_DIALOG_TURNS.find(
      (turn) => frame >= turn.fromFrame && frame < turn.toFrame,
    ) ?? WUDU_DIALOG_TURNS[WUDU_DIALOG_TURNS.length - 1];

  const currentSubtitle: SubtitleSegment =
    WUDU_SUBTITLE_SEGMENTS.find(
      (seg) => frame >= seg.fromFrame && frame < seg.toFrame,
    ) ?? WUDU_SUBTITLE_SEGMENTS[WUDU_SUBTITLE_SEGMENTS.length - 1];

  const isZainabActive = currentTurn.speaker === "zainab";
  const activeColor = isZainabActive
    ? WUDU_COLORS.zainab
    : WUDU_COLORS.fatimah;

  const enterOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(
    frame,
    [WUDU_DIALOG_FRAMES - 10, WUDU_DIALOG_FRAMES],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const progress = Math.min(
    1,
    Math.max(0, (frame + WUDU_INTRO_FRAMES) / WUDU_TOTAL_FRAMES),
  );

  const showNihayah = currentTurn.showRefs.includes("nihayah");
  const showMughni = currentTurn.showRefs.includes("mughni");
  const bothCardsVisible = showNihayah && showMughni;

  return (
    <WuduPaperBackground>
      <Audio src={staticFile("audio/voiceover.wav")} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
          opacity: enterOpacity * exitOpacity,
          minHeight: 0,
        }}
      >
        {/* 1. Header, progress bar & 2 Badge Pembicara */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <span
              style={{
                fontSize: 30,
                fontWeight: FONT_WEIGHTS.bold,
                color: COLORS.textPrimary,
              }}
            >
              Wudu &amp; Rambut Ati-Ati
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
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
              height: 7,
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
          <div style={{ display: "flex", gap: 18, width: "100%" }}>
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

        {/* 2. Area tengah: Karakter SVG bergantian + Diagram Siluet + Kartu Ibarat */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            flex: 1,
            justifyContent: "space-between",
            minHeight: 0,
          }}
        >
          <AnimatedSpeakerCharacters
            activeSpeaker={currentTurn.speaker}
            turnId={currentTurn.id}
            turnStartFrame={currentTurn.fromFrame}
          />

          <IdzarFaceDiagram mode={currentTurn.diagramMode} />

          {/* Kartu ibarat asli */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              flex: 1,
              justifyContent: "center",
              minHeight: 0,
            }}
          >
            {showNihayah && (
              <KitabReferenceCard
                item={WUDU_KITAB_REFS.nihayah}
                emphasized={currentTurn.id === 3}
                compact={bothCardsVisible}
              />
            )}
            {showMughni && (
              <KitabReferenceCard
                item={WUDU_KITAB_REFS.mughni}
                emphasized={currentTurn.id === 5}
                compact={bothCardsVisible}
              />
            )}
          </div>
        </div>

        {/* 3. Subtitle dinamis di area aman bawah */}
        <DynamicSubtitle segment={currentSubtitle} />
      </div>
    </WuduPaperBackground>
  );
};

/**
 * Adegan Penutup / Outro (90 frame / 3 detik setelah dialog selesai).
 * Minimalis dengan teks utama "Terima kasih sudah menonton"
 * dan sub-teks "Semoga bermanfaat".
 */
const WuduOutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rise = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 110, mass: 1 },
  });

  return (
    <WuduPaperBackground>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          opacity: fadeIn,
          transform: `translateY(${(1 - rise) * 20}px)`,
        }}
      >
        <div
          style={{
            width: 96,
            height: 6,
            borderRadius: 999,
            backgroundColor: WUDU_COLORS.zainab,
            opacity: 0.75,
          }}
        />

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
            lineHeight: 1.22,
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
            fontWeight: FONT_WEIGHTS.medium,
            fontStyle: "italic",
            color: COLORS.textSecondary,
          }}
        >
          Semoga bermanfaat
        </p>

        <div
          style={{
            marginTop: 18,
            padding: "12px 30px",
            borderRadius: 999,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.borderLight}`,
            fontSize: 26,
            fontWeight: FONT_WEIGHTS.medium,
            color: COLORS.textSecondary,
          }}
        >
          Fikih Wudu • Mazhab Syafi&apos;i
        </div>
      </div>
    </WuduPaperBackground>
  );
};

/**
 * Komposisi lengkap "WuduIdzar" (57.27 detik / 1718 frame @ 30 fps, 1080×1920):
 * - Frame 0–90 (3s): Intro tanpa suara dialog, dengan efek gemericik air keran lembut.
 * - Frame 90–1628 (51.25s): Audio dialog public/audio/voiceover.wav + karakter SVG + diagram + ibarat + subtitle.
 * - Frame 1628–1718 (3s): Outro minimalis "Terima kasih sudah menonton".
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

      {/* Adegan penutup 90 frame (3 detik) setelah dialog selesai */}
      <Sequence
        name="Outro WuduIdzar"
        from={WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES}
        durationInFrames={WUDU_OUTRO_FRAMES}
      >
        <WuduOutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

import React from "react";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  EditorialHeroSubtitle,
  buildSubtitleChunks,
} from "../components/EditorialHeroSubtitle";
import { HijrahRouteMap } from "../components/HijrahRouteMap";
import { ReferencesEndCard } from "../components/ReferencesEndCard";
import { SourceFootnote } from "../components/SourceFootnote";
import {
  END_VIDEO_SEC,
  HIJRAH_AYAHS,
  HIJRAH_DATA,
  HIJRAH_FOOTNOTES,
  HIJRAH_FPS,
  HIJRAH_SLIDES,
  HIJRAH_TOTAL_FRAMES,
  HijrahAyah,
  HijrahTimelineSlide,
  MAP_STAGE1_TSUR_LOCK,
  REFERENCES_START_SEC,
} from "../data/hijrah-timeline";

export { HIJRAH_DATA, HIJRAH_FPS, HIJRAH_TOTAL_FRAMES };

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: SANS_FONT } = loadPlusJakartaSans("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const SUBTITLE_CHUNKS = buildSubtitleChunks(HIJRAH_DATA.words, "top-left");
const CROSSFADE_SEC = 0.65;

/**
 * Partikel debu cahaya halus yang deterministik untuk render paralel Remotion.
 */
const DUST_PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const seed = i * 97.31;
  return {
    id: i,
    x: (seed * 17.3) % 100,
    y: (seed * 31.7) % 100,
    size: 2.2 + ((seed * 3.1) % 4.0),
    speedX: 0.32 + ((seed * 1.9) % 0.8),
    speedY: -0.28 - ((seed * 2.3) % 0.7),
    baseOpacity: 0.1 + ((seed * 4.7) % 0.2),
    phase: (seed * 0.7) % (Math.PI * 2),
  };
});

const DustParticlesOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {DUST_PARTICLES.map((p) => {
        const px = (p.x + t * p.speedX * 1.4) % 106;
        const py = (p.y + t * p.speedY * 1.9 + 120) % 106;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.4 + p.phase);
        const opacity = p.baseOpacity * twinkle;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${px - 3}%`,
              top: `${py - 3}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: "#F2D99B",
              opacity,
              boxShadow: `0 0 ${p.size * 3}px rgba(200, 157, 70, 0.5)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const VisualSlideLayer: React.FC<{
  slide: HijrahTimelineSlide;
  currentTimeSec: number;
  isFirst: boolean;
  isLast: boolean;
}> = ({ slide, currentTimeSec, isFirst, isLast }) => {
  const visibleStart = isFirst ? slide.start : slide.start - CROSSFADE_SEC * 0.5;
  const visibleEnd = isLast ? slide.end : slide.end + CROSSFADE_SEC * 0.5;

  if (currentTimeSec < visibleStart - 0.1 || currentTimeSec > visibleEnd + 0.1) {
    return null;
  }

  const fadeIn = isFirst
    ? 1
    : interpolate(
        currentTimeSec,
        [visibleStart, visibleStart + CROSSFADE_SEC],
        [0, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.ease),
        }
      );

  const fadeOut = isLast
    ? 1
    : interpolate(
        currentTimeSec,
        [visibleEnd - CROSSFADE_SEC, visibleEnd],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.ease),
        }
      );

  const opacity = Math.min(fadeIn, fadeOut);
  const progress = interpolate(
    currentTimeSec,
    [slide.start, slide.end],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  if (slide.type === "map" && slide.mapStage) {
    // Khusus Tahap 1: garis biru leg1 STOP tepat di Bukit Tsur saat kata "Gua Tsur" selesai
    const leg1Override =
      slide.mapStage === 1
        ? interpolate(
            currentTimeSec,
            [MAP_STAGE1_TSUR_LOCK.start, MAP_STAGE1_TSUR_LOCK.stopAt],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            }
          )
        : undefined;

    return (
      <AbsoluteFill style={{ opacity }}>
        <HijrahRouteMap
          stage={slide.mapStage}
          progress={progress}
          legProgressOverride={leg1Override}
          timeSec={currentTimeSec}
          fontFamily={SANS_FONT}
        />
      </AbsoluteFill>
    );
  }

  let scale = 1.06;
  let translateX = 0;
  let translateY = 0;

  if (slide.motion === "zoom-in") {
    scale = interpolate(progress, [0, 1], [1.02, 1.11]);
    translateY = interpolate(progress, [0, 1], [8, -12]);
  } else if (slide.motion === "zoom-out") {
    scale = interpolate(progress, [0, 1], [1.12, 1.02]);
    translateY = interpolate(progress, [0, 1], [-10, 10]);
  } else if (slide.motion === "pan-right") {
    scale = 1.1;
    translateX = interpolate(progress, [0, 1], [-22, 22]);
    translateY = interpolate(progress, [0, 1], [-5, 5]);
  } else {
    scale = 1.1;
    translateX = interpolate(progress, [0, 1], [22, -22]);
    translateY = interpolate(progress, [0, 1], [5, -5]);
  }

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      {slide.src && (
        <Img
          src={staticFile(slide.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
            filter: "contrast(1.04) brightness(0.88)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Kartu 4 ayat Al-Qur'an:
 *   Baris 1: nama surat (Surah Al-Anfal)
 *   Baris 2 (tepat DI BAWAH nama surat): Ayat 30
 *   Baris 3 (tengah besar, dir="rtl", tegak, font Amiri): teks Arab lengkap
 *   Baris 4 (bawah): terjemahan Indonesia muncul bertahap
 */
const AyahOverlay: React.FC<{
  ayah: HijrahAyah;
  currentTimeSec: number;
}> = ({ ayah, currentTimeSec }) => {
  const fadeIn = interpolate(
    currentTimeSec,
    [ayah.start, ayah.start + 0.45],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const fadeOut = interpolate(
    currentTimeSec,
    [ayah.end - 0.4, ayah.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.ease),
    }
  );
  const alpha = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(fadeIn, [0, 1], [18, 0]);

  const transProg = interpolate(
    currentTimeSec,
    [ayah.start + 0.65, ayah.start + 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(11, 16, 26, ${0.62 * alpha})`,
        justifyContent: "center",
        alignItems: "center",
        paddingLeft: 86,
        paddingRight: 132,
        paddingTop: 180,
        paddingBottom: 240,
        opacity: alpha,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 28,
          transform: `translateY(${translateY}px)`,
          maxWidth: 860,
        }}
      >
        {/* Baris 1 & Baris 2: Nama Surat, dan Ayat XX SELALU tepat di bawahnya */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <div
            style={{
              fontFamily: SANS_FONT,
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "#E9F54B",
              textShadow: "0 2px 12px rgba(0,0,0,0.7)",
            }}
          >
            {ayah.surah}
          </div>
          <div
            style={{
              fontFamily: SANS_FONT,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: "#F6F8C4",
              textShadow: "0 2px 10px rgba(0,0,0,0.7)",
            }}
          >
            {ayah.ayah}
          </div>
        </div>

        {/* Baris 3: Teks Arab lengkap tegak RTL dengan font Naskh Amiri */}
        <div
          dir="rtl"
          style={{
            fontFamily: AMIRI_FONT,
            fontSize: ayah.arabic.length > 55 ? 58 : 68,
            fontWeight: 700,
            lineHeight: 1.9,
            letterSpacing: 0,
            unicodeBidi: "isolate",
            color: "#FFFFFF",
            fontStyle: "normal",
            textShadow: "0 6px 24px rgba(0,0,0,0.78)",
          }}
        >
          {ayah.arabic}
        </div>

        {/* Garis tipis emas pemisah */}
        <div
          style={{
            width: 110,
            height: 2,
            background:
              "linear-gradient(90deg, rgba(200,157,70,0) 0%, #C89D46 50%, rgba(200,157,70,0) 100%)",
            opacity: transProg,
          }}
        />

        {/* Baris 4: Terjemahan Indonesia muncul bertahap */}
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 33,
            fontWeight: 400,
            lineHeight: 1.5,
            color: "rgba(245, 243, 236, 0.96)",
            opacity: transProg,
            transform: `translateY(${interpolate(transProg, [0, 1], [10, 0])}px)`,
            textShadow: "0 3px 16px rgba(0,0,0,0.75)",
          }}
        >
          {ayah.translation}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HijrahMadinahVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / HIJRAH_FPS;

  const activeSlide =
    HIJRAH_SLIDES.find(
      (s) => currentTimeSec >= s.start && currentTimeSec < s.end
    ) ?? HIJRAH_SLIDES[HIJRAH_SLIDES.length - 1];

  const activeAyah = HIJRAH_AYAHS.find(
    (a) => currentTimeSec >= a.start && currentTimeSec <= a.end
  );

  const isReferencesActive = currentTimeSec >= REFERENCES_START_SEC;

  // Fade-out lembut audio ambient hingga frame terakhir
  const ambientVolume = interpolate(
    currentTimeSec,
    [END_VIDEO_SEC - 1.8, END_VIDEO_SEC],
    [0.14, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Fade-out lembut visual di 0.7 detik terakhir video
  const endFade = interpolate(
    currentTimeSec,
    [END_VIDEO_SEC - 0.7, END_VIDEO_SEC],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B101A" }}>
      {/* Audio Narasi Utama */}
      <Audio src={staticFile(HIJRAH_DATA.audioFile)} volume={1.0} />

      {/* Backsound Ambient Gurun Lembut (~ -26 dB di bawah narasi, loop + fade-out akhir) */}
      {HIJRAH_DATA.ambientAudioFile && (
        <Audio
          src={staticFile(HIJRAH_DATA.ambientAudioFile)}
          volume={ambientVolume}
          loop
        />
      )}

      {/* Lapisan Visual */}
      <AbsoluteFill style={{ opacity: endFade }}>
        {HIJRAH_SLIDES.map((slide, idx) => (
          <VisualSlideLayer
            key={slide.id}
            slide={slide}
            currentTimeSec={currentTimeSec}
            isFirst={idx === 0}
            isLast={idx === HIJRAH_SLIDES.length - 1}
          />
        ))}

        {/* Vignette tipis agar subtitle atas & bawah makin tajam */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 48%, rgba(27,38,59,0.03) 40%, rgba(10,14,22,0.44) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Partikel debu cahaya halus */}
        <DustParticlesOverlay />

        {/* Kartu Ayat Al-Qur'an */}
        {activeAyah && (
          <AyahOverlay ayah={activeAyah} currentTimeSec={currentTimeSec} />
        )}

        {/* Subtitle Bertingkat Diagonal 3 Baris (sembunyi saat ayat atau layar rujukan) */}
        <EditorialHeroSubtitle
          chunks={SUBTITLE_CHUNKS}
          currentTimeSec={currentTimeSec}
          fps={HIJRAH_FPS}
          fontFamily={SANS_FONT}
          overridePosition={activeSlide?.subtitlePosition}
          hidden={Boolean(activeAyah) || isReferencesActive}
        />

        {/* Micro-Teks Rujukan Kitab per adegan (sembunyi saat ayat atau layar rujukan) */}
        <SourceFootnote
          items={HIJRAH_FOOTNOTES}
          currentTimeSec={currentTimeSec}
          fontFamily={SANS_FONT}
          hidden={Boolean(activeAyah) || isReferencesActive}
        />

        {/* Layar Penutup Rujukan Utama */}
        <ReferencesEndCard
          startSec={REFERENCES_START_SEC}
          currentTimeSec={currentTimeSec}
          fontFamily={SANS_FONT}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

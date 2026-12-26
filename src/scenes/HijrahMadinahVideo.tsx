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
  SubtitlePosition,
  WordTimestamp,
  buildSubtitleChunks,
} from "../components/EditorialHeroSubtitle";
import { HijrahMapStage, HijrahRouteMap } from "../components/HijrahRouteMap";
import hijrahDataJson from "../data/hijrah-timestamps.json";

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: SANS_FONT } = loadPlusJakartaSans("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export interface HijrahVisualSlide {
  type: "image" | "map";
  src?: string;
  mapStage?: HijrahMapStage;
  start: number;
  end: number;
  motion: "zoom-in" | "zoom-out" | "pan-left" | "pan-right";
  subtitlePosition: SubtitlePosition;
}

export interface HijrahAyah {
  ref: string;
  arabic: string;
  translation: string;
  start: number;
  end: number;
}

export interface HijrahBeat {
  id: number;
  name: string;
  start: number;
  end: number;
  slides: HijrahVisualSlide[];
  ayah?: HijrahAyah;
}

export interface HijrahData {
  title: string;
  audioFile: string;
  ambientAudioFile?: string;
  durationSeconds: number;
  paddingEndSeconds: number;
  fps: number;
  totalFrames: number;
  beats: HijrahBeat[];
  words: WordTimestamp[];
}

export const HIJRAH_DATA = hijrahDataJson as HijrahData;
export const HIJRAH_FPS = HIJRAH_DATA.fps || 30;
export const HIJRAH_TOTAL_FRAMES = HIJRAH_DATA.totalFrames || 6204;

const ALL_SLIDES: HijrahVisualSlide[] = HIJRAH_DATA.beats.flatMap(
  (b) => b.slides
);
const ALL_AYAHS: HijrahAyah[] = HIJRAH_DATA.beats
  .map((b) => b.ayah)
  .filter((a): a is HijrahAyah => Boolean(a));
const SUBTITLE_CHUNKS = buildSubtitleChunks(HIJRAH_DATA.words, "top-left");

const CROSSFADE_SEC = 0.72;

/**
 * Partikel debu cahaya halus yang deterministik untuk render paralel Remotion.
 */
const DUST_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const seed = i * 97.31;
  return {
    id: i,
    x: (seed * 17.3) % 100,
    y: (seed * 31.7) % 100,
    size: 2.2 + ((seed * 3.1) % 4.4),
    speedX: 0.35 + ((seed * 1.9) % 0.9),
    speedY: -0.3 - ((seed * 2.3) % 0.8),
    baseOpacity: 0.12 + ((seed * 4.7) % 0.24),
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
              boxShadow: `0 0 ${p.size * 3}px rgba(200, 157, 70, 0.55)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const VisualSlideLayer: React.FC<{
  slide: HijrahVisualSlide;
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
    [visibleStart, visibleEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  if (slide.type === "map" && slide.mapStage) {
    return (
      <AbsoluteFill style={{ opacity }}>
        <HijrahRouteMap
          stage={slide.mapStage}
          progress={progress}
          fontFamily={SANS_FONT}
        />
      </AbsoluteFill>
    );
  }

  let scale = 1.06;
  let translateX = 0;
  let translateY = 0;

  if (slide.motion === "zoom-in") {
    scale = interpolate(progress, [0, 1], [1.02, 1.12]);
    translateY = interpolate(progress, [0, 1], [10, -14]);
  } else if (slide.motion === "zoom-out") {
    scale = interpolate(progress, [0, 1], [1.14, 1.02]);
    translateY = interpolate(progress, [0, 1], [-12, 10]);
  } else if (slide.motion === "pan-right") {
    scale = 1.11;
    translateX = interpolate(progress, [0, 1], [-24, 24]);
    translateY = interpolate(progress, [0, 1], [-6, 6]);
  } else {
    scale = 1.11;
    translateX = interpolate(progress, [0, 1], [24, -24]);
    translateY = interpolate(progress, [0, 1], [6, -6]);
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
            filter: "sepia(0.10) saturate(1.06) contrast(1.05) brightness(0.84)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Tampilan tenang 4 ayat Al-Qur'an di tengah layar saat ayat dibacakan.
 */
const AyahOverlay: React.FC<{
  ayah: HijrahAyah;
  currentTimeSec: number;
}> = ({ ayah, currentTimeSec }) => {
  const fadeIn = interpolate(
    currentTimeSec,
    [ayah.start, ayah.start + 0.5],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const fadeOut = interpolate(
    currentTimeSec,
    [ayah.end - 0.45, ayah.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.ease),
    }
  );
  const alpha = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(fadeIn, [0, 1], [20, 0]);

  const transProg = interpolate(
    currentTimeSec,
    [ayah.start + 0.7, ayah.start + 1.5],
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
          gap: 32,
          transform: `translateY(${translateY}px)`,
          maxWidth: 860,
        }}
      >
        {/* Nama surat & ayat kecil (kuning lembut #E9F54B) */}
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#E9F54B",
            textShadow: "0 2px 12px rgba(0,0,0,0.65)",
          }}
        >
          {ayah.ref}
        </div>

        {/* Teks Arab lengkap tegak RTL dengan font Naskh Amiri */}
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
            textShadow: "0 6px 24px rgba(0,0,0,0.75)",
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

        {/* Terjemahan Indonesia muncul bertahap */}
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 33,
            fontWeight: 400,
            lineHeight: 1.5,
            color: "rgba(245, 243, 236, 0.94)",
            opacity: transProg,
            transform: `translateY(${interpolate(transProg, [0, 1], [10, 0])}px)`,
            textShadow: "0 3px 16px rgba(0,0,0,0.72)",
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
    ALL_SLIDES.find(
      (s) => currentTimeSec >= s.start && currentTimeSec < s.end
    ) ?? ALL_SLIDES[ALL_SLIDES.length - 1];

  const activeAyah = ALL_AYAHS.find(
    (a) => currentTimeSec >= a.start && currentTimeSec <= a.end
  );

  // Fade-out lembut di 1.0 detik terakhir video
  const endFade = interpolate(
    currentTimeSec,
    [HIJRAH_DATA.durationSeconds + 0.4, HIJRAH_DATA.durationSeconds + HIJRAH_DATA.paddingEndSeconds],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B101A" }}>
      {/* Audio Narasi Utama */}
      <Audio src={staticFile(HIJRAH_DATA.audioFile)} volume={1.0} />

      {/* Backsound Ambient Gurun Lembut (~ -26 dB di bawah narasi) */}
      {HIJRAH_DATA.ambientAudioFile && (
        <Audio src={staticFile(HIJRAH_DATA.ambientAudioFile)} volume={0.14} />
      )}

      {/* Lapisan Visual (20 gambar 9:16 + 4 tahap peta SVG) */}
      <AbsoluteFill style={{ opacity: endFade }}>
        {ALL_SLIDES.map((slide, idx) => (
          <VisualSlideLayer
            key={`${slide.type}-${slide.src ?? slide.mapStage}-${idx}`}
            slide={slide}
            currentTimeSec={currentTimeSec}
            isFirst={idx === 0}
            isLast={idx === ALL_SLIDES.length - 1}
          />
        ))}

        {/* Vignette sinematik hangat-gelap */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 48%, rgba(27,38,59,0.06) 35%, rgba(10,14,22,0.58) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Partikel debu cahaya halus */}
        <DustParticlesOverlay />

        {/* Tampilan Ayat Al-Qur'an (saat ayat dibacakan, subtitle Latin disembunyikan) */}
        {activeAyah && (
          <AyahOverlay ayah={activeAyah} currentTimeSec={currentTimeSec} />
        )}

        {/* Subtitle Bertingkat Diagonal 3 Baris (Editorial Hero Subtitle) */}
        <EditorialHeroSubtitle
          chunks={SUBTITLE_CHUNKS}
          currentTimeSec={currentTimeSec}
          fps={HIJRAH_FPS}
          fontFamily={SANS_FONT}
          overridePosition={activeSlide?.subtitlePosition}
          hidden={Boolean(activeAyah)}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

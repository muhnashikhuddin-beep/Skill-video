import React from "react";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CATEGORY_STYLES,
  CategoryIcon,
  HighlightCategory,
  tokenizeHighlightedText,
} from "../components/hijrah/HijrahHighlight";
import hijrahDataJson from "../data/hijrah-timestamps.json";

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: SANS_FONT } = loadPlusJakartaSans("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export interface HijrahImageSlide {
  src: string;
  start: number;
  end: number;
  motion: "zoom-in" | "zoom-out" | "pan-left" | "pan-right";
}

export interface HijrahAyah {
  ref: string;
  arabic: string;
  translation: string;
  start: number;
  end: number;
}

export interface HijrahHikmah {
  number: string;
  title: string;
  start: number;
}

export interface HijrahBabak {
  id: number;
  label: string;
  title: string;
  start: number;
  end: number;
  images: HijrahImageSlide[];
  ayah?: HijrahAyah;
  hikmah?: HijrahHikmah[];
}

export interface HijrahSegment {
  babak: number;
  start: number;
  end: number;
  text: string;
  isAyah: boolean;
}

export interface HijrahBadge {
  category: HighlightCategory;
  text: string;
  start: number;
  end: number;
}

export interface HijrahData {
  title: string;
  audioFile: string;
  durationSeconds: number;
  fps: number;
  totalFrames: number;
  babak: HijrahBabak[];
  segments: HijrahSegment[];
  badges: HijrahBadge[];
}

export const HIJRAH_DATA = hijrahDataJson as HijrahData;
export const HIJRAH_FPS = HIJRAH_DATA.fps || 30;
export const HIJRAH_TOTAL_FRAMES = HIJRAH_DATA.totalFrames || 4140;

const ALL_SLIDES: HijrahImageSlide[] = HIJRAH_DATA.babak.flatMap(
  (b) => b.images
);

const ALL_AYAHS: HijrahAyah[] = HIJRAH_DATA.babak
  .map((b) => b.ayah)
  .filter((a): a is HijrahAyah => Boolean(a));

const CROSSFADE_SEC = 0.85;

/**
 * Partikel debu cahaya halus yang deterministik (aman untuk render parallel Remotion).
 */
const DUST_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const seed = i * 97.31;
  return {
    id: i,
    x: ((seed * 17.3) % 100),
    y: ((seed * 31.7) % 100),
    size: 2.5 + ((seed * 3.1) % 5),
    speedX: 0.4 + ((seed * 1.9) % 1.1),
    speedY: -0.35 - ((seed * 2.3) % 0.9),
    baseOpacity: 0.14 + ((seed * 4.7) % 0.28),
    phase: (seed * 0.7) % (Math.PI * 2),
  };
});

const DustParticlesOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {DUST_PARTICLES.map((p) => {
        const px = (p.x + t * p.speedX * 1.6) % 106;
        const py = (p.y + t * p.speedY * 2.2 + 120) % 106;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.5 + p.phase);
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
              backgroundColor: "#F7DC9C",
              opacity,
              boxShadow: `0 0 ${p.size * 3}px rgba(245, 198, 108, 0.7)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Layer gambar pemandangan dengan animasi slow Ken Burns dan transisi crossfade halus.
 */
const CinematicSlideLayer: React.FC<{
  slide: HijrahImageSlide;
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
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  let scale = 1.06;
  let translateX = 0;
  let translateY = 0;

  if (slide.motion === "zoom-in") {
    scale = interpolate(progress, [0, 1], [1.02, 1.13]);
    translateY = interpolate(progress, [0, 1], [12, -16]);
  } else if (slide.motion === "zoom-out") {
    scale = interpolate(progress, [0, 1], [1.14, 1.03]);
    translateY = interpolate(progress, [0, 1], [-14, 12]);
  } else if (slide.motion === "pan-right") {
    scale = 1.12;
    translateX = interpolate(progress, [0, 1], [-28, 28]);
    translateY = interpolate(progress, [0, 1], [-8, 8]);
  } else {
    scale = 1.12;
    translateX = interpolate(progress, [0, 1], [28, -28]);
    translateY = interpolate(progress, [0, 1], [8, -8]);
  }

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      <Img
        src={staticFile(slide.src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
          filter: "sepia(0.14) saturate(1.12) contrast(1.06) brightness(0.88)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Header atas tipis dengan label babak dan judul adegan.
 */
const BabakHeader: React.FC<{
  babak: HijrahBabak;
  currentTimeSec: number;
  hideOpacity: number;
}> = ({ babak, currentTimeSec, hideOpacity }) => {
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, Math.round((currentTimeSec - babak.start) * fps));
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 120, mass: 0.9 },
  });

  const opacity = enter * (1 - hideOpacity);
  const translateY = interpolate(enter, [0, 1], [-18, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 86,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 12,
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(18, 13, 9, 0.58)",
          border: "1px solid rgba(245, 176, 65, 0.45)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: "#F5B041",
            boxShadow: "0 0 10px rgba(245, 176, 65, 0.9)",
          }}
        />
        <span
          style={{
            fontFamily: SANS_FONT,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2.2,
            textTransform: "uppercase",
            color: "#F5B041",
          }}
        >
          {babak.label}
        </span>
      </div>

      <h1
        style={{
          fontFamily: SANS_FONT,
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.16,
          color: "#FFF7E8",
          margin: 0,
          textShadow: "0 4px 24px rgba(0, 0, 0, 0.72)",
          maxWidth: 920,
        }}
      >
        {babak.title}
      </h1>
    </div>
  );
};

/**
 * Badge highlight estetik di zona tersendiri tepat di atas subtitle agar tidak tumpang tindih.
 */
const ActiveBadgesBar: React.FC<{
  badges: HijrahBadge[];
  currentTimeSec: number;
  hideOpacity: number;
}> = ({ badges, currentTimeSec, hideOpacity }) => {
  const { fps } = useVideoConfig();
  const active = badges
    .filter((b) => currentTimeSec >= b.start && currentTimeSec <= b.end)
    .slice(-3);

  if (active.length === 0 || hideOpacity >= 0.99) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 392,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        opacity: 1 - hideOpacity,
        pointerEvents: "none",
      }}
    >
      {active.map((badge, idx) => {
        const localFrame = Math.max(
          0,
          Math.round((currentTimeSec - badge.start) * fps)
        );
        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 18, stiffness: 170, mass: 0.7 },
        });
        const fadeOut = interpolate(
          currentTimeSec,
          [badge.end - 0.25, badge.end],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const style = CATEGORY_STYLES[badge.category];
        return (
          <div
            key={`${badge.category}-${badge.text}-${idx}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 11, 8, 0.76)",
              border: `1.5px solid ${style.border}`,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(10px)",
              opacity: pop * fadeOut,
              transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
            }}
          >
            <CategoryIcon category={badge.category} size={22} color={style.color} />
            <span
              style={{
                fontFamily: SANS_FONT,
                fontSize: 25,
                fontWeight: badge.category === "name" ? 700 : 600,
                color: badge.category === "event" ? "#E8DFCA" : style.color,
                letterSpacing: 0.3,
              }}
            >
              {badge.text}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Teks narasi berjalan di sepertiga bawah dengan highlight warna 3 kategori otomatis.
 */
const DynamicCaptionBar: React.FC<{
  segment: HijrahSegment | undefined;
  currentTimeSec: number;
  hideOpacity: number;
}> = ({ segment, currentTimeSec, hideOpacity }) => {
  if (!segment || segment.isAyah || hideOpacity >= 0.99) {
    return null;
  }

  const fadeIn = interpolate(
    currentTimeSec,
    [segment.start, segment.start + 0.25],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeOut = interpolate(
    currentTimeSec,
    [segment.end - 0.2, segment.end],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut) * (1 - hideOpacity);
  const tokens = tokenizeHighlightedText(segment.text);

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        right: 52,
        bottom: 132,
        display: "flex",
        justifyContent: "center",
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          padding: "26px 32px",
          borderRadius: 26,
          background:
            "linear-gradient(180deg, rgba(16, 12, 9, 0.78) 0%, rgba(12, 9, 7, 0.88) 100%)",
          border: "1px solid rgba(232, 223, 202, 0.16)",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.52)",
          backdropFilter: "blur(12px)",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: SANS_FONT,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.48,
            color: "#F8F3E8",
            margin: 0,
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.45)",
          }}
        >
          {tokens.map((tok, i) => {
            if (!tok.category) {
              return <React.Fragment key={i}>{tok.text}</React.Fragment>;
            }
            const st = CATEGORY_STYLES[tok.category];
            if (tok.category === "place") {
              return (
                <span
                  key={i}
                  style={{
                    color: st.color,
                    fontWeight: 700,
                    padding: "0 4px",
                  }}
                >
                  {tok.text}
                </span>
              );
            }
            if (tok.category === "name") {
              return (
                <span
                  key={i}
                  style={{
                    color: st.color,
                    fontWeight: 800,
                  }}
                >
                  {tok.text}
                </span>
              );
            }
            return (
              <span
                key={i}
                style={{
                  color: "#E8DFCA",
                  fontWeight: 700,
                  borderBottom: `3px solid ${st.color}`,
                  paddingBottom: 2,
                }}
              >
                {tok.text}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
};

/**
 * Overlay ayat Al-Qur'an di tengah layar dengan latar digelapkan 55-65%.
 */
const AyahOverlay: React.FC<{
  ayah: HijrahAyah;
  currentTimeSec: number;
  strength: number;
}> = ({ ayah, currentTimeSec, strength }) => {
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, Math.round((currentTimeSec - ayah.start) * fps));
  const reveal = spring({
    frame: localFrame,
    fps,
    config: { damping: 22, stiffness: 100, mass: 1 },
  });
  const transOpacity = interpolate(
    currentTimeSec,
    [ayah.start + 0.6, ayah.start + 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(8, 6, 4, ${0.62 * strength})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 68px",
        opacity: strength,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
          maxWidth: 940,
          transform: `translateY(${interpolate(reveal, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            padding: "10px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(245, 176, 65, 0.16)",
            border: "1.5px solid rgba(245, 176, 65, 0.6)",
          }}
        >
          <span
            style={{
              fontFamily: SANS_FONT,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: "#F5B041",
              textTransform: "uppercase",
            }}
          >
            {ayah.ref}
          </span>
        </div>

        <p
          dir="rtl"
          style={{
            fontFamily: AMIRI_FONT,
            fontStyle: "normal",
            fontWeight: 700,
            fontSize: ayah.arabic.length > 75 ? 56 : 66,
            lineHeight: 1.95,
            color: "#FFF9EC",
            textAlign: "center",
            direction: "rtl",
            unicodeBidi: "isolate",
            margin: 0,
            textShadow: "0 4px 28px rgba(0, 0, 0, 0.7)",
          }}
        >
          {ayah.arabic}
        </p>

        <div
          style={{
            width: 140,
            height: 2,
            background:
              "linear-gradient(90deg, transparent 0%, #F5B041 50%, transparent 100%)",
          }}
        />

        <p
          style={{
            fontFamily: SANS_FONT,
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1.55,
            color: "#E8DFCA",
            textAlign: "center",
            margin: 0,
            opacity: transOpacity,
            maxWidth: 860,
          }}
        >
          “{ayah.translation}”
        </p>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 3 Poin Hikmah Hijrah pada Babak 6 yang muncul bergantian sesuai narasi penutup.
 */
const HikmahClosingCards: React.FC<{
  hikmah: HijrahHikmah[];
  currentTimeSec: number;
}> = ({ hikmah, currentTimeSec }) => {
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 390,
        display: "flex",
        flexDirection: "column",
        gap: 24,
        pointerEvents: "none",
      }}
    >
      {hikmah.map((item) => {
        if (currentTimeSec < item.start) {
          return null;
        }
        const localFrame = Math.max(
          0,
          Math.round((currentTimeSec - item.start) * fps)
        );
        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 18, stiffness: 120, mass: 0.85 },
        });
        return (
          <div
            key={item.number}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "26px 32px",
              borderRadius: 24,
              backgroundColor: "rgba(18, 13, 9, 0.72)",
              border: "1.5px solid rgba(245, 176, 65, 0.48)",
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
              backdropFilter: "blur(12px)",
              opacity: pop,
              transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                backgroundColor: "rgba(245, 176, 65, 0.2)",
                border: "1.5px solid #F5B041",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#F5B041",
                }}
              >
                {item.number}
              </span>
            </div>
            <span
              style={{
                fontFamily: SANS_FONT,
                fontSize: 36,
                fontWeight: 700,
                color: "#FFF8EA",
                lineHeight: 1.25,
              }}
            >
              {item.title}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const HijrahMadinahVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentTimeSec = frame / fps;

  const activeBabak =
    HIJRAH_DATA.babak.find(
      (b) => currentTimeSec >= b.start && currentTimeSec < b.end
    ) ?? HIJRAH_DATA.babak[HIJRAH_DATA.babak.length - 1];

  const activeSegment = HIJRAH_DATA.segments.find(
    (s) => currentTimeSec >= s.start && currentTimeSec <= s.end
  );

  // Deteksi ayat Al-Qur'an yang sedang dibacakan beserta transisi fade halus
  let activeAyah: HijrahAyah | null = null;
  let ayahStrength = 0;

  for (const ayah of ALL_AYAHS) {
    if (currentTimeSec >= ayah.start - 0.35 && currentTimeSec <= ayah.end + 0.1) {
      activeAyah = ayah;
      const fIn = interpolate(
        currentTimeSec,
        [ayah.start - 0.35, ayah.start + 0.3],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      const fOut = interpolate(
        currentTimeSec,
        [ayah.end - 0.45, ayah.end],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      ayahStrength = Math.min(fIn, fOut);
      break;
    }
  }

  // Fade out visual lembut di akhir video
  const endFade = interpolate(
    frame,
    [durationInFrames - 28, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const progressPct = Math.min(100, Math.max(0, (frame / durationInFrames) * 100));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0806" }}>
      <Audio src={staticFile(HIJRAH_DATA.audioFile)} />

      {/* 1. Background landscape slides dengan slow Ken Burns & crossfade */}
      <AbsoluteFill style={{ opacity: endFade }}>
        {ALL_SLIDES.map((slide, idx) => (
          <CinematicSlideLayer
            key={`${slide.src}-${idx}`}
            slide={slide}
            currentTimeSec={currentTimeSec}
            isFirst={idx === 0}
            isLast={idx === ALL_SLIDES.length - 1}
          />
        ))}

        {/* 2. Warm golden-brown desert grading tint */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16, 11, 7, 0.58) 0%, rgba(168, 114, 52, 0.08) 42%, rgba(12, 8, 5, 0.72) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* 3. Subtle cinematic vignette */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 42%, rgba(8, 5, 3, 0.62) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* 4. Floating golden dust light particles */}
        <DustParticlesOverlay />

        {/* 5. Top progress bar */}
        <div
          style={{
            position: "absolute",
            top: 52,
            left: 56,
            right: 56,
            height: 5,
            borderRadius: 99,
            backgroundColor: "rgba(255, 245, 224, 0.2)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              backgroundColor: "#F5B041",
              boxShadow: "0 0 12px rgba(245, 176, 65, 0.85)",
            }}
          />
        </div>

        {/* 6. Babak Header */}
        <BabakHeader
          babak={activeBabak}
          currentTimeSec={currentTimeSec}
          hideOpacity={ayahStrength}
        />

        {/* 7. Babak 6 Hikmah cards */}
        {activeBabak.hikmah && (
          <HikmahClosingCards
            hikmah={activeBabak.hikmah}
            currentTimeSec={currentTimeSec}
          />
        )}

        {/* 8. Floating highlight badges (disembunyikan saat ayat) */}
        <ActiveBadgesBar
          badges={HIJRAH_DATA.badges}
          currentTimeSec={currentTimeSec}
          hideOpacity={ayahStrength}
        />

        {/* 9. Dynamic running captions with 3-category inline highlight */}
        <DynamicCaptionBar
          segment={activeSegment}
          currentTimeSec={currentTimeSec}
          hideOpacity={ayahStrength}
        />

        {/* 10. Qur'an Ayah Overlay (saat 4 ayat dibacakan) */}
        {activeAyah && ayahStrength > 0.01 && (
          <AyahOverlay
            ayah={activeAyah}
            currentTimeSec={currentTimeSec}
            strength={ayahStrength}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

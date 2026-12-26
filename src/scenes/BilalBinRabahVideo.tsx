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
import { BilalEndCard } from "../components/bilal/BilalEndCard";
import { Chapter2EditorialView } from "../components/bilal/Chapter2EditorialView";
import {
  BilalDustOverlay,
  KabahClosingSilhouette,
} from "../components/bilal/WatercolorOverlays";
import {
  BILAL_END_SEC,
  BILAL_FPS,
  BILAL_TOTAL_FRAMES,
  BilalChapter1Scene,
  CHAPTER1_CUES,
  CHAPTER1_FOOTER,
  CHAPTER1_LABEL,
  CHAPTER1_SCENES,
  CHAPTER2_FOOTER,
  CHAPTER_CROSSFADE_SEC,
  CHAPTER_TRANSITION_SEC,
  CLOSING_KABA,
  Chapter1SubtitleCue,
} from "../data/bilal-timeline";

export { BILAL_FPS, BILAL_TOTAL_FRAMES };

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: SANS_FONT } = loadPlusJakartaSans("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const SCENE_CROSSFADE_SEC = 0.65;

const WatercolorSceneLayer: React.FC<{
  scene: BilalChapter1Scene;
  currentTimeSec: number;
  isFirst: boolean;
  isLast: boolean;
}> = ({ scene, currentTimeSec, isFirst, isLast }) => {
  const visibleStart = isFirst
    ? scene.start
    : scene.start - SCENE_CROSSFADE_SEC * 0.5;
  const visibleEnd = isLast
    ? scene.end
    : scene.end + SCENE_CROSSFADE_SEC * 0.5;

  if (
    currentTimeSec < visibleStart - 0.1 ||
    currentTimeSec > visibleEnd + 0.1
  ) {
    return null;
  }

  const fadeIn = isFirst
    ? 1
    : interpolate(
        currentTimeSec,
        [visibleStart, visibleStart + SCENE_CROSSFADE_SEC],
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
        [visibleEnd - SCENE_CROSSFADE_SEC, visibleEnd],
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
    [scene.start, scene.end],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  let scale = 1.05;
  let translateX = 0;
  let translateY = 0;

  if (scene.motion === "zoom-in") {
    scale = interpolate(progress, [0, 1], [1.02, 1.11]);
    translateY = interpolate(progress, [0, 1], [8, -14]);
  } else if (scene.motion === "zoom-out") {
    scale = interpolate(progress, [0, 1], [1.11, 1.02]);
    translateY = interpolate(progress, [0, 1], [-10, 10]);
  } else if (scene.motion === "pan-right") {
    scale = 1.09;
    translateX = interpolate(progress, [0, 1], [-18, 18]);
    translateY = interpolate(progress, [0, 1], [-4, 4]);
  } else {
    scale = 1.09;
    translateX = interpolate(progress, [0, 1], [18, -18]);
    translateY = interpolate(progress, [0, 1], [4, -4]);
  }

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      <Img
        src={staticFile(scene.src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
          filter: scene.filter,
        }}
      />
      {scene.id === "liberation" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 52% 38%, rgba(255, 224, 152, 0.22) 0%, rgba(214, 154, 72, 0.08) 46%, rgba(44, 30, 18, 0.2) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const renderProgressiveWords = (
  text: string,
  currentTimeSec: number,
  startSec: number,
  stepSec: number,
  wordOffset: number,
  yOffset = 10,
  dir?: "rtl"
) => {
  const words = text.split(/\s+/).filter(Boolean);
  return words.map((word, idx) => {
    const wStart = startSec + (wordOffset + idx) * stepSec;
    const prog = interpolate(currentTimeSec, [wStart, wStart + 0.28], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const ty = interpolate(prog, [0, 1], [yOffset, 0]);
    return (
      <span
        key={`${dir ?? "ltr"}-${word}-${idx}`}
        style={{
          display: "inline-block",
          whiteSpace: "nowrap",
          opacity: prog,
          transform: `translateY(${ty}px)`,
          marginRight: dir === "rtl" ? 0 : idx < words.length - 1 ? "0.26em" : 0,
          marginLeft: dir === "rtl" && idx < words.length - 1 ? "0.22em" : 0,
        }}
      >
        {word}
      </span>
    );
  });
};

const Chapter1SubtitleOverlay: React.FC<{
  cue: Chapter1SubtitleCue;
  currentTimeSec: number;
}> = ({ cue, currentTimeSec }) => {
  const fadeOut = interpolate(
    currentTimeSec,
    [Math.max(cue.start + 0.25, cue.end - 0.28), cue.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.ease),
    }
  );

  const pos = cue.position ?? "top-left";
  const isCentered = pos === "center" || pos === "top-center";

  const wrapperStyle: React.CSSProperties =
    pos === "center"
      ? {
          position: "absolute",
          left: 72,
          right: 72,
          top: "46%",
          transform: "translateY(-50%)",
          alignItems: "center",
          textAlign: "center",
        }
      : pos === "top-center"
        ? {
            position: "absolute",
            left: 72,
            right: 72,
            top: 235,
            alignItems: "center",
            textAlign: "center",
          }
        : {
            position: "absolute",
            left: 76,
            right: 84,
            top: 220,
            alignItems: "flex-start",
            textAlign: "left",
          };

  // Hitung urutan dan tempo kemunculan bertahap mengikuti durasi suara cue
  const leadCount = cue.lead ? cue.lead.split(/\s+/).filter(Boolean).length : 0;
  const arabicCount = cue.arabic
    ? cue.arabic.split(/\s+/).filter(Boolean).length
    : 0;
  const heroCount = cue.hero ? cue.hero.split(/\s+/).filter(Boolean).length : 0;
  const followCount = cue.follow
    ? cue.follow.split(/\s+/).filter(Boolean).length
    : 0;
  const totalUnits = Math.max(
    1,
    leadCount + arabicCount + heroCount + followCount
  );

  const speakSpan = Math.max(0.45, (cue.end - cue.start - 0.45) * 0.72);
  const stepSec =
    totalUnits <= 1 ? 0 : Math.min(0.42, Math.max(0.11, speakSpan / totalUnits));

  const arabicOffset = leadCount;
  const heroOffset = leadCount + arabicCount;
  const followOffset = leadCount + arabicCount + heroCount;

  const heroLen = cue.hero?.length ?? 0;
  const heroFontSize =
    heroLen <= 8 ? 104 : heroLen <= 14 ? 86 : heroLen <= 18 ? 74 : 64;

  const scrimFadeIn = interpolate(
    currentTimeSec,
    [cue.start, cue.start + 0.35],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <div
      style={{
        ...wrapperStyle,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        opacity: fadeOut,
        pointerEvents: "none",
        zIndex: 14,
      }}
    >
      {cue.lead && (
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 40,
            fontWeight: 600,
            lineHeight: 1.18,
            color: "#FDF9F0",
            textShadow:
              "0 4px 18px rgba(32, 20, 10, 0.85), 0 1px 6px rgba(32, 20, 10, 0.72)",
          }}
        >
          {renderProgressiveWords(
            cue.lead,
            currentTimeSec,
            cue.start,
            stepSec,
            0,
            10
          )}
        </div>
      )}

      {pos === "center" && (
        <div
          style={{
            position: "absolute",
            inset: "-180px -120px -180px -120px",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(36, 22, 10, 0.48) 0%, rgba(36, 22, 10, 0.2) 42%, rgba(36, 22, 10, 0) 70%)",
            opacity: scrimFadeIn,
            pointerEvents: "none",
            zIndex: -1,
          }}
        />
      )}

      {cue.arabic && (
        <div
          dir="rtl"
          style={{
            fontFamily: AMIRI_FONT,
            fontSize: pos === "center" ? 132 : 82,
            fontWeight: 700,
            lineHeight: 1.45,
            color: "#F8DC84",
            unicodeBidi: "isolate",
            textShadow:
              "0 6px 26px rgba(28, 18, 8, 0.82), 0 0 34px rgba(240, 198, 92, 0.34)",
            marginTop: pos === "center" ? 0 : 4,
            marginBottom: pos === "center" ? 8 : 0,
          }}
        >
          {renderProgressiveWords(
            cue.arabic,
            currentTimeSec,
            cue.start,
            Math.max(stepSec, pos === "center" ? 0.95 : 0.45),
            arabicOffset,
            14,
            "rtl"
          )}
        </div>
      )}

      {cue.hero && (
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: heroFontSize,
            fontWeight: 800,
            lineHeight: 1.0,
            letterSpacing: "-0.025em",
            color: "#F7D36C",
            textShadow:
              "0 6px 24px rgba(28, 18, 8, 0.84), 0 0 28px rgba(235, 192, 78, 0.28)",
          }}
        >
          {renderProgressiveWords(
            cue.hero,
            currentTimeSec,
            cue.start,
            Math.max(stepSec, 0.16),
            heroOffset,
            14
          )}
        </div>
      )}

      {cue.follow && (
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: pos === "center" ? 42 : 36,
            fontWeight: pos === "center" ? 600 : 500,
            lineHeight: 1.25,
            color: "rgba(253, 248, 236, 0.96)",
            marginTop: 4,
            textAlign: isCentered ? "center" : "left",
            textShadow:
              "0 4px 18px rgba(28, 18, 8, 0.84), 0 1px 6px rgba(28, 18, 8, 0.72)",
          }}
        >
          {renderProgressiveWords(
            cue.follow,
            currentTimeSec,
            cue.start,
            stepSec,
            followOffset,
            10
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Penutup Chapter 2 (117.0s -> 126.18s): kembali ke ilustrasi cat air
 * siluet atap Ka'bah di bawah langit Makkah yang luas dan bercahaya keemasan.
 */
const ClosingKabahScene: React.FC<{ currentTimeSec: number }> = ({
  currentTimeSec,
}) => {
  if (currentTimeSec < CLOSING_KABA.start - 0.1) return null;

  const fadeIn = interpolate(
    currentTimeSec,
    [CLOSING_KABA.start, CLOSING_KABA.start + CHAPTER_CROSSFADE_SEC],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.ease),
    }
  );

  const progress = interpolate(
    currentTimeSec,
    [CLOSING_KABA.start, CLOSING_KABA.end],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const imgScale = interpolate(progress, [0, 1], [1.03, 1.1]);

  const line1Prog = interpolate(
    currentTimeSec,
    [CLOSING_KABA.arabicStart, CLOSING_KABA.arabicStart + 0.85],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const line2Prog = interpolate(
    currentTimeSec,
    [CLOSING_KABA.laIlahaStart, CLOSING_KABA.laIlahaStart + 0.85],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <AbsoluteFill style={{ opacity: fadeIn, zIndex: 25, overflow: "hidden" }}>
      <Img
        src={staticFile("images/bilal/03-ahad-light.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${imgScale})`,
          filter: "contrast(1.06) saturate(1.08) brightness(0.92)",
        }}
      />

      <KabahClosingSilhouette progress={progress} />
      <BilalDustOverlay />

      {/* Gradasi lembut atas & bawah untuk keterbacaan teks Arab & footer */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: "46%",
          background:
            "linear-gradient(180deg, rgba(28, 18, 8, 0.56) 0%, rgba(28, 18, 8, 0.24) 60%, rgba(28, 18, 8, 0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "24%",
          background:
            "linear-gradient(0deg, rgba(16, 11, 6, 0.78) 0%, rgba(16, 11, 6, 0) 100%)",
        }}
      />

      {/* Teks Arab besar: Takbir & Syahadat */}
      <div
        style={{
          position: "absolute",
          left: 68,
          right: 68,
          top: 300,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 30,
        }}
      >
        <div
          dir="rtl"
          style={{
            fontFamily: AMIRI_FONT,
            fontSize: 70,
            fontWeight: 700,
            lineHeight: 1.55,
            color: "#F9E096",
            opacity: line1Prog,
            transform: `translateY(${interpolate(line1Prog, [0, 1], [16, 0])}px)`,
            textShadow:
              "0 6px 26px rgba(24, 15, 6, 0.85), 0 0 32px rgba(244, 200, 92, 0.3)",
          }}
        >
          {CLOSING_KABA.arabicLine1}
        </div>
        <div
          dir="rtl"
          style={{
            fontFamily: AMIRI_FONT,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.65,
            color: "#FFF7E0",
            opacity: line2Prog,
            transform: `translateY(${interpolate(line2Prog, [0, 1], [14, 0])}px)`,
            textShadow: "0 6px 24px rgba(24, 15, 6, 0.85)",
          }}
        >
          {CLOSING_KABA.arabicLine2}
        </div>

        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 28,
            fontWeight: 500,
            lineHeight: 1.5,
            color: "rgba(252, 245, 228, 0.9)",
            opacity: Math.max(line1Prog * 0.85, line2Prog),
            textShadow: "0 3px 16px rgba(24, 15, 6, 0.85)",
            marginTop: 8,
          }}
        >
          <div>{CLOSING_KABA.subLine1}</div>
          <div style={{ opacity: line2Prog }}>{CLOSING_KABA.subLine2}</div>
        </div>
      </div>

      {/* Footer sumber tetap ditampilkan */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 118,
          fontFamily: SANS_FONT,
          fontSize: 22,
          fontWeight: 500,
          color: "rgba(250, 243, 228, 0.88)",
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.72)",
        }}
      >
        {CHAPTER2_FOOTER}
      </div>
    </AbsoluteFill>
  );
};

export const BilalBinRabahVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / BILAL_FPS;

  // Cross-fade 0.6s dari Chapter 1 (cat air) menuju Chapter 2 (kertas krem)
  const chapter2Alpha = interpolate(
    currentTimeSec,
    [CHAPTER_TRANSITION_SEC - CHAPTER_CROSSFADE_SEC * 0.5, CHAPTER_TRANSITION_SEC + CHAPTER_CROSSFADE_SEC * 0.5],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.ease),
    }
  );

  // Fade-out lembut di 0.5s terakhir end-card
  const endFade = interpolate(
    currentTimeSec,
    [BILAL_END_SEC - 0.55, BILAL_END_SEC],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const activeCue = CHAPTER1_CUES.find(
    (c) => currentTimeSec >= c.start && currentTimeSec <= c.end
  );

  const showChapter1 =
    currentTimeSec <= CHAPTER_TRANSITION_SEC + CHAPTER_CROSSFADE_SEC * 0.6;
  const showChapter2 =
    currentTimeSec >= CHAPTER_TRANSITION_SEC - CHAPTER_CROSSFADE_SEC * 0.6 &&
    currentTimeSec <= CLOSING_KABA.start + CHAPTER_CROSSFADE_SEC + 0.1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#24190F" }}>
      {/* Audio narasi utama yang sudah disinkronkan */}
      <Audio src={staticFile("audio/bilal-narasi.wav")} volume={1.0} />

      <AbsoluteFill style={{ opacity: endFade }}>
        {/* === CHAPTER 1: ILUSTRASI CAT AIR & TINTA PENA === */}
        {showChapter1 && (
          <AbsoluteFill>
            {CHAPTER1_SCENES.map((scene, idx) => (
              <WatercolorSceneLayer
                key={scene.id}
                scene={scene}
                currentTimeSec={currentTimeSec}
                isFirst={idx === 0}
                isLast={idx === CHAPTER1_SCENES.length - 1}
              />
            ))}

            {/* Gradasi halus atas & bawah agar label chapter, subtitle & footer selalu terbaca */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: "36%",
                background:
                  "linear-gradient(180deg, rgba(28, 18, 9, 0.56) 0%, rgba(28, 18, 9, 0.22) 55%, rgba(28, 18, 9, 0) 100%)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: "22%",
                background:
                  "linear-gradient(0deg, rgba(20, 13, 6, 0.72) 0%, rgba(20, 13, 6, 0) 100%)",
                pointerEvents: "none",
              }}
            />

            <BilalDustOverlay />

            {/* Label Chapter kiri atas */}
            <div
              style={{
                position: "absolute",
                left: 76,
                top: 126,
                fontFamily: SANS_FONT,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(252, 244, 224, 0.92)",
                textShadow: "0 2px 10px rgba(24, 15, 6, 0.72)",
                zIndex: 15,
              }}
            >
              {CHAPTER1_LABEL}
            </div>

            {/* Subtitle progresif */}
            {activeCue && (
              <Chapter1SubtitleOverlay
                cue={activeCue}
                currentTimeSec={currentTimeSec}
              />
            )}

            {/* Footer tetap bawah Chapter 1 */}
            <div
              style={{
                position: "absolute",
                left: 72,
                right: 72,
                bottom: 118,
                fontFamily: SANS_FONT,
                fontSize: 22,
                fontWeight: 500,
                color: "rgba(252, 244, 228, 0.88)",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.78)",
                zIndex: 15,
              }}
            >
              {CHAPTER1_FOOTER}
            </div>
          </AbsoluteFill>
        )}

        {/* === CHAPTER 2: EDITORIAL KERTAS KREM HANGAT === */}
        {showChapter2 && (
          <AbsoluteFill style={{ opacity: chapter2Alpha, zIndex: 18 }}>
            <Chapter2EditorialView
              currentTimeSec={currentTimeSec}
              sansFont={SANS_FONT}
              amiriFont={AMIRI_FONT}
            />
          </AbsoluteFill>
        )}

        {/* === PENUTUP: KA'BAH & TAKBIR === */}
        <ClosingKabahScene currentTimeSec={currentTimeSec} />

        {/* === END-CARD: KITAB SUMBER RUJUKAN === */}
        <BilalEndCard currentTimeSec={currentTimeSec} sansFont={SANS_FONT} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

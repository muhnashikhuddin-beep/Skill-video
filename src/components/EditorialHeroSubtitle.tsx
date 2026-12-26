import React from "react";
import { Easing, interpolate, spring } from "remotion";

export type SubtitlePosition =
  | "top-left"
  | "top-center"
  | "mid-left"
  | "lower-left"
  | "center";

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  isHero: boolean;
  isFollowAyat?: boolean;
  chunkId: number;
  position?: SubtitlePosition;
}

export interface SubtitleChunk {
  chunkId: number;
  start: number;
  end: number;
  position: SubtitlePosition;
  hasHero: boolean;
  isSurahAyatStack: boolean;
  leadWords: WordTimestamp[];
  heroWords: WordTimestamp[];
  followWords: WordTimestamp[];
}

export const SAFE_ZONE = {
  left: 80,
  right: 130,
  top: 160,
  bottom: 240,
} as const;

const FADE_OUT_SEC = 0.18;

/**
 * Frasa pendek yang wajib tetap 1 baris utuh (white-space: nowrap)
 * termasuk apostrof pada "Ummu Ma'bad" dan "Asma'".
 */
const NOWRAP_HERO_PATTERNS = [
  "ummu ma'bad",
  "sayembara 100 unta",
  "darun nadwah",
  "abu jahl",
  "abu bakar",
  "gua tsur",
  "asma'",
  "abu buraidah",
  "masjid quba",
  "kaum anshar",
  "surah al-anfal",
  "surah yasin",
  "surah at-taubah",
  "surah al-mu'minun",
];

function shouldKeepHeroNowrap(heroText: string): boolean {
  const low = heroText.toLowerCase().replace(/[,.;:]+$/g, "").trim();
  return NOWRAP_HERO_PATTERNS.some((p) => low === p);
}

/**
 * Mengelompokkan array WordTimestamp menjadi lockup 2–5 kata per tampilan.
 */
export function buildSubtitleChunks(
  words: WordTimestamp[],
  defaultPosition: SubtitlePosition = "top-left"
): SubtitleChunk[] {
  const byChunk = new Map<number, WordTimestamp[]>();
  for (const w of words) {
    const list = byChunk.get(w.chunkId) ?? [];
    list.push(w);
    byChunk.set(w.chunkId, list);
  }

  const chunks: SubtitleChunk[] = [];
  for (const [chunkId, group] of Array.from(byChunk.entries()).sort(
    (a, b) => a[0] - b[0]
  )) {
    if (group.length === 0) continue;
    const start = group[0].start;
    const end = group[group.length - 1].end;
    const position =
      group.find((w) => w.position)?.position ?? defaultPosition;

    const firstHeroIdx = group.findIndex((w) => w.isHero);
    const hasHero = firstHeroIdx !== -1;
    const isSurahAyatStack = group.some((w) => Boolean(w.isFollowAyat));

    if (hasHero) {
      let lastHeroIdx = firstHeroIdx;
      for (let i = firstHeroIdx; i < group.length; i++) {
        if (group[i].isHero) lastHeroIdx = i;
        else break;
      }
      chunks.push({
        chunkId,
        start,
        end,
        position,
        hasHero: true,
        isSurahAyatStack,
        leadWords: group.slice(0, firstHeroIdx),
        heroWords: group.slice(firstHeroIdx, lastHeroIdx + 1),
        followWords: group.slice(lastHeroIdx + 1),
      });
    } else {
      const splitIdx = Math.ceil(group.length / 2);
      chunks.push({
        chunkId,
        start,
        end,
        position,
        hasHero: false,
        isSurahAyatStack: false,
        leadWords: group.slice(0, splitIdx),
        heroWords: [],
        followWords: group.slice(splitIdx),
      });
    }
  }
  return chunks;
}

/**
 * Auto-fit ukuran huruf hero agar frasa panjang (mis. "Ummu Ma'bad" 1 baris utuh,
 * "sayembara 100 unta", "Abu Ayyub al-Anshari") selalu muat rapi di lebar aman (~780px).
 */
function computeHeroFontSize(
  heroText: string,
  nowrap: boolean
): {
  fontSize: number;
  maxWidth: number;
} {
  const len = heroText.trim().length;
  const maxWidth = 820;

  if (nowrap) {
    if (len <= 6) return { fontSize: 132, maxWidth };
    if (len <= 10) return { fontSize: 112, maxWidth };
    if (len <= 12) return { fontSize: 100, maxWidth };
    if (len <= 15) return { fontSize: 84, maxWidth };
    if (len <= 18) return { fontSize: 72, maxWidth };
    return { fontSize: 66, maxWidth };
  }

  if (len <= 6) return { fontSize: 134, maxWidth };
  if (len <= 10) return { fontSize: 116, maxWidth };
  if (len <= 14) return { fontSize: 98, maxWidth };
  if (len <= 18) return { fontSize: 84, maxWidth };
  return { fontSize: 74, maxWidth };
}

function getContainerPositionStyle(
  position: SubtitlePosition
): React.CSSProperties {
  const base: React.CSSProperties = {
    position: "absolute",
    left: SAFE_ZONE.left,
    right: SAFE_ZONE.right,
    display: "flex",
    flexDirection: "column",
    pointerEvents: "none",
  };

  switch (position) {
    case "top-center":
      return {
        ...base,
        top: SAFE_ZONE.top + 20,
        alignItems: "center",
      };
    case "mid-left":
      return {
        ...base,
        top: "38%",
        transform: "translateY(-50%)",
        alignItems: "flex-start",
      };
    case "lower-left":
      return {
        ...base,
        bottom: SAFE_ZONE.bottom + 130,
        alignItems: "flex-start",
      };
    case "center":
      return {
        ...base,
        top: "50%",
        transform: "translateY(-50%)",
        alignItems: "center",
      };
    case "top-left":
    default:
      return {
        ...base,
        top: SAFE_ZONE.top + 24,
        alignItems: "flex-start",
      };
  }
}

export const EditorialHeroSubtitle: React.FC<{
  chunks: SubtitleChunk[];
  currentTimeSec: number;
  fps: number;
  fontFamily: string;
  overridePosition?: SubtitlePosition;
  hidden?: boolean;
}> = ({
  chunks,
  currentTimeSec,
  fps,
  fontFamily,
  overridePosition,
  hidden = false,
}) => {
  if (hidden) return null;

  let active: SubtitleChunk | undefined;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextStart = i + 1 < chunks.length ? chunks[i + 1].start : c.end + 0.6;
    const displayEnd = Math.min(c.end + 0.36, nextStart - 0.02);
    if (currentTimeSec >= c.start - 0.04 && currentTimeSec <= displayEnd) {
      active = c;
      break;
    }
  }

  if (!active) return null;

  const activeIdx = chunks.findIndex((c) => c.chunkId === active!.chunkId);
  const nextStart =
    activeIdx + 1 < chunks.length
      ? chunks[activeIdx + 1].start
      : active.end + 0.6;
  const displayEnd = Math.min(active.end + 0.36, nextStart - 0.02);

  const exitOpacity = interpolate(
    currentTimeSec,
    [Math.max(active.start + 0.05, displayEnd - FADE_OUT_SEC), displayEnd],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.ease),
    }
  );

  const pos = overridePosition ?? active.position;
  const posStyle = getContainerPositionStyle(pos);

  const renderAnimatedWord = (
    w: WordTimestamp,
    idx: number,
    yOffset = 10
  ) => {
    const prog = interpolate(
      currentTimeSec,
      [w.start - 0.04, w.start + 0.18],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      }
    );
    const ty = interpolate(prog, [0, 1], [yOffset, 0]);
    return (
      <span
        key={`${w.chunkId}-${idx}-${w.start}`}
        style={{
          display: "inline-block",
          whiteSpace: "nowrap",
          opacity: prog,
          transform: `translateY(${ty}px)`,
          marginRight: "0.26em",
        }}
      >
        {w.word}
      </span>
    );
  };

  // Soft radial vignette scrim transparan (BUKAN kotak/pill hitam)
  const scrimStyle: React.CSSProperties = {
    position: "relative",
    display: "inline-flex",
    flexDirection: "column",
    maxWidth: 860,
    padding: "14px 20px 18px 8px",
    opacity: exitOpacity,
  };

  const radialScrim: React.CSSProperties = {
    position: "absolute",
    inset: "-120px -180px -120px -160px",
    background:
      "radial-gradient(ellipse at 50% 50%, rgba(12, 16, 24, 0.38) 0%, rgba(12, 16, 24, 0.16) 36%, rgba(12, 16, 24, 0) 64%)",
    pointerEvents: "none",
    zIndex: 0,
  };

  // Lockup 2 baris minimalis putih bersih (transisi tanpa kata penting)
  if (!active.hasHero) {
    return (
      <div style={posStyle}>
        <div style={scrimStyle}>
          <div style={radialScrim} />
          <div
            style={{
              position: "relative",
              zIndex: 1,
              fontFamily,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 4,
              lineHeight: 1.06,
            }}
          >
            {active.leadWords.length > 0 && (
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 600,
                  color: "#FFFFFF",
                  letterSpacing: "-0.015em",
                  textShadow:
                    "0 4px 18px rgba(0,0,0,0.82), 0 1px 6px rgba(0,0,0,0.75)",
                }}
              >
                {active.leadWords.map((w, i) => renderAnimatedWord(w, i, 10))}
              </div>
            )}
            {active.followWords.length > 0 && (
              <div
                style={{
                  fontSize: 46,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.96)",
                  letterSpacing: "-0.01em",
                  paddingLeft: active.leadWords.length > 0 ? 40 : 0,
                  textShadow:
                    "0 4px 18px rgba(0,0,0,0.82), 0 1px 6px rgba(0,0,0,0.75)",
                }}
              >
                {active.followWords.map((w, i) =>
                  renderAnimatedWord(w, i + 10, 8)
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Lockup 3 baris diagonal asimetris dengan HERO WORD kuning-limau bercahaya
  const heroTextRaw = active.heroWords.map((w) => w.word).join(" ");
  const heroText = heroTextRaw.replace(/[,.;:]+$/g, "");
  const nowrap = shouldKeepHeroNowrap(heroText);
  const { fontSize: heroSize, maxWidth: heroMaxW } = computeHeroFontSize(
    heroText,
    nowrap
  );
  const heroStart = active.heroWords[0].start;

  const heroFrameDelta = Math.max(0, (currentTimeSec - (heroStart - 0.03)) * fps);
  const heroSpring =
    currentTimeSec >= heroStart - 0.04
      ? spring({
          frame: heroFrameDelta,
          fps,
          config: { damping: 14, stiffness: 190, mass: 0.72 },
        })
      : 0;
  const heroOpacity = interpolate(
    currentTimeSec,
    [heroStart - 0.04, heroStart + 0.1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const heroScale = interpolate(heroSpring, [0, 1], [0.9, 1]);
  const glowIntensity = interpolate(heroSpring, [0, 1], [0.3, 1]);

  return (
    <div style={posStyle}>
      <div style={scrimStyle}>
        <div style={radialScrim} />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            fontFamily,
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "stretch",
            maxWidth: heroMaxW,
          }}
        >
          {/* Baris 1: Lead-in putih rata kiri */}
          {active.leadWords.length > 0 && (
            <div
              style={{
                alignSelf: "flex-start",
                fontSize: 45,
                fontWeight: 600,
                lineHeight: 1.0,
                letterSpacing: "-0.01em",
                color: "#FFFFFF",
                marginBottom: 4,
                textShadow:
                  "0 4px 18px rgba(0,0,0,0.85), 0 1px 6px rgba(0,0,0,0.78)",
              }}
            >
              {active.leadWords.map((w, i) => renderAnimatedWord(w, i, 10))}
            </div>
          )}

          {/* Baris 2: Hero Word besar kuning-limau bercahaya (layer shadow + layer gradient) */}
          <div
            style={{
              position: "relative",
              alignSelf: "flex-start",
              fontSize: heroSize,
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: "-0.03em",
              maxWidth: heroMaxW,
              opacity: heroOpacity,
              transform: `scale(${heroScale})`,
              transformOrigin: "left center",
              whiteSpace: nowrap ? "nowrap" : "normal",
              wordBreak: "keep-all",
              overflowWrap: "normal",
            }}
          >
            {/* Layer bayangan gelap & outer glow kuning-limau */}
            <div
              aria-hidden
              style={{
                color: "#DDF528",
                textShadow: `0 6px 22px rgba(0,0,0,0.82), 0 0 26px rgba(232,250,52,${
                  0.45 * glowIntensity
                }), 0 0 54px rgba(203,227,24,${0.22 * glowIntensity})`,
                userSelect: "none",
              }}
            >
              {heroText}
            </div>
            {/* Layer gradasi vertikal tajam di atas glow */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "linear-gradient(180deg, #F2FF4A 0%, #D9F024 55%, #CBE318 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {heroText}
            </div>
          </div>

          {/* Baris 3: Follow-up putih (untuk Surah + ayat, WAJIB tepat di bawah nama surat!) */}
          {active.followWords.length > 0 && (
            <div
              style={{
                alignSelf: active.isSurahAyatStack ? "flex-start" : "flex-end",
                textAlign: active.isSurahAyatStack ? "left" : "right",
                fontSize: active.isSurahAyatStack ? 46 : 45,
                fontWeight: active.isSurahAyatStack ? 700 : 500,
                lineHeight: 1.0,
                letterSpacing: "-0.01em",
                color: active.isSurahAyatStack ? "#F3F8B8" : "#FFFFFF",
                marginTop: active.isSurahAyatStack ? 10 : 6,
                textShadow:
                  "0 4px 18px rgba(0,0,0,0.85), 0 1px 6px rgba(0,0,0,0.78)",
              }}
            >
              {active.followWords.map((w, i) =>
                renderAnimatedWord(w, i + 20, 8)
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

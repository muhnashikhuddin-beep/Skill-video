import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMerriweather } from "@remotion/google-fonts/Merriweather";
import { Easing } from "remotion";

const { fontFamily: AMIRI_FONT } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const { fontFamily: INTER_FONT } = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const { fontFamily: MERRIWEATHER_FONT } = loadMerriweather("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export const NIB1_FPS = 30;
export const NIB1_WIDTH = 1080;
export const NIB1_HEIGHT = 1920;

export const NIB1_AUDIO_PATH = "audio/Nabi Ibrahim part 1-cut.wav";
export const NIB1_AUDIO_DURATION_SEC = 173.425;
export const NIB1_END_CARD_START_SEC = 173.43;
export const NIB1_TOTAL_DURATION_SEC = 176.03;
export const NIB1_TOTAL_FRAMES = Math.round(NIB1_TOTAL_DURATION_SEC * NIB1_FPS); // 5289

/** Batas detik peralihan Scene 07a (kunang-kunang gelap) ke 07b (kitab kertas krem) */
export const NIB1_KUNANG_KITAB_START_SEC = 113.23;

/** File video asli di folder public/ (dicek via PyAV metadata) */
export const NIB1_VIDEO_ASSETS = {
  candleIntro: "840243411_1798885756249416.mp4", // 720×1280, 24fps, 10.027s
  candleDurationSec: 10.027,
  bonfireLoop: "958219472_1798884968553572.mp4", // 1080×1920, 24fps, 15.019s
  bonfireDurationSec: 15.019,
  introCutSec: 4.5,
  introCrossfadeSec: 0.4,
} as const;

export const NIB1_SAFE_ZONE = {
  top: 160,
  bottom: 280,
  left: 80,
  right: 80,
} as const;

export const NIB1_COLORS = {
  // Editorial paper (untuk adegan ayat, kitab, tasyjir, & EndCard)
  paperBg: "#F5EFE6",
  surface: "#FFFDF8",
  text: "#1E1E1E",
  muted: "#59544C",
  border: "#D6CCC2",
  accent: "#B85D43", // Terracotta
  secondary: "#4A5D6E", // Slate blue
  gold: "#D4B475",
  highlighter: "#FFDC36",

  // Sinematik 3D (api, malam gurun, lautan api)
  nightTop: "#0E1621",
  nightMid: "#1B293B",
  fireDark: "#1E0F0A",
  fireMid: "#4A1C0E",
  ember: "#FF7B29",
  flameGold: "#FFD479",
  coolCyan: "#7ED9FF",
  fireflyGlow: "#D9FF70",
} as const;

export const NIB1_FONTS = {
  serif: `${MERRIWEATHER_FONT}, Georgia, serif`,
  sans: `${INTER_FONT}, sans-serif`,
  arabic: `${AMIRI_FONT}, serif`,
} as const;

export const NIB1_FONT_SIZES = {
  kicker: 25,
  title: 56,
  subtitle: 40,
  arabicLarge: 54,
  body: 28,
} as const;

export const NIB1_MOTION = {
  fadeFrames: 12,
  springCalm: { damping: 18, stiffness: 110, mass: 1 },
  springSnappy: { damping: 16, stiffness: 150, mass: 0.9 },
  easeInOut: Easing.inOut(Easing.cubic),
  easeOut: Easing.out(Easing.cubic),
} as const;

export const NIB1_ARABIC_STYLE = {
  fontFamily: NIB1_FONTS.arabic,
  direction: "rtl" as const,
  unicodeBidi: "isolate" as const,
  letterSpacing: 0,
  lineHeight: 1.9,
} as const;

export interface Nib1SceneDef {
  id: string;
  number: string;
  label: string;
  startSec: number;
  endSec: number;
  from: number;
  durationInFrames: number;
}

const makeScene = (
  id: string,
  number: string,
  label: string,
  startSec: number,
  endSec: number
): Nib1SceneDef => {
  const from = Math.round(startSec * NIB1_FPS);
  const to = Math.round(endSec * NIB1_FPS);
  return {
    id,
    number,
    label,
    startSec,
    endSec,
    from,
    durationInFrames: Math.max(1, to - from),
  };
};

export const NIB1_SCENES = {
  hook: makeScene("hook", "01 / 10", "Ujian Api & Logika Manusia", 0.0, 12.33),
  ibrahimFire: makeScene("ibrahimFire", "02 / 10", "Selamat di Lautan Api", 12.33, 19.54),
  quran: makeScene("quran", "03 / 10", "QS. Al-Anbiya: 69", 19.54, 36.53),
  ulama: makeScene("ulama", "04 / 10", "Syaikh Husain al-Jisr", 36.53, 50.94),
  duaTeori: makeScene("duaTeori", "05 / 10", "Dua Teori Sains Abad 19", 50.94, 87.94),
  materialis: makeScene("materialis", "06 / 10", "Penolakan Kaum Materialis", 87.94, 100.94),
  kunang: makeScene("kunang", "07 / 10", "Logika 1 · Kunang-Kunang", 100.94, 125.23),
  partikel: makeScene("partikel", "08 / 10", "Logika 2 · Gerak Partikel", 125.23, 143.54),
  mukhasshis: makeScene("mukhasshis", "09 / 10", "Al-Mukhasshis · Sang Penentu", 143.54, 161.14),
  cliffhanger: makeScene("cliffhanger", "10 / 10", "Tantangan Sains Modern", 161.14, 173.44),
  endCard: makeScene("endCard", "TAMAT", "Bersambung ke Part 2", 173.44, 176.04),
} as const;

export const NIB1_KITAB_ASSETS = {
  coverHusun: "images/cover_husun.jpg",
  kunangIbarot: "images/nabi-ibrahim/kitab-hlm74-kunang.png",
  kunangAspect: 4.2456,
  kunangHighlights: [
    { leftPct: 4.22, topPct: 0, widthPct: 37.33, heightPct: 26.42, startSec: 115.73, endSec: 116.83 },
    { leftPct: 68.89, topPct: 59.43, widthPct: 26.89, heightPct: 33.96, startSec: 117.23, endSec: 118.53 },
  ],
  partikelIbarot: "images/nabi-ibrahim/kitab-hlm75-partikel.png",
  partikelAspect: 6.2452,
  partikelHighlights: [
    { leftPct: 67.07, topPct: 50, widthPct: 31.72, heightPct: 45.45, startSec: 134.64, endSec: 136.24 },
    { leftPct: 11.86, topPct: 50, widthPct: 29.54, heightPct: 45.45, startSec: 138.74, endSec: 140.84 },
  ],
  mukhasshisIbarot: "images/nabi-ibrahim/kitab-hlm75-mukhasshis.png",
  mukhasshisAspect: 6.3684,
  mukhasshisHighlights: [
    { leftPct: 32.69, topPct: 0, widthPct: 31.48, heightPct: 46.15, startSec: 151.74, endSec: 152.94 },
    { leftPct: 55.93, topPct: 47.69, widthPct: 43.1, heightPct: 46.15, startSec: 159.14, endSec: 160.84 },
  ],
} as const;

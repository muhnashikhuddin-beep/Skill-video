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

export const NIB2_FPS = 30;
export const NIB2_WIDTH = 1080;
export const NIB2_HEIGHT = 1920;

export const NIB2_AUDIO_PATH = "audio/Nabi Ibrahim part 2.wav";
export const NIB2_AUDIO_DURATION_SEC = 173.51;
export const NIB2_END_CARD_START_SEC = 173.51;
export const NIB2_TOTAL_DURATION_SEC = 176.1;
export const NIB2_TOTAL_FRAMES = Math.round(NIB2_TOTAL_DURATION_SEC * NIB2_FPS); // 5283

export const NIB2_SAFE_ZONE = {
  top: 160,
  bottom: 280,
  left: 80,
  right: 80,
} as const;

export const NIB2_COLORS = {
  paperBg: "#F5EFE6",
  surface: "#FFFDF8",
  text: "#1E1E1E",
  muted: "#59544C",
  border: "#D6CCC2",
  accent: "#B85D43",
  secondary: "#4A5D6E",
  gold: "#D4B475",
  coolCyan: "#5ce1e6",
  warmOrange: "#ff7b00",
  yellowActive: "#FFD166",
  fireflyLime: "#C8F560",
  darkBg: "#060d18",
} as const;

export const NIB2_FONTS = {
  serif: `${MERRIWEATHER_FONT}, Georgia, serif`,
  sans: `${INTER_FONT}, sans-serif`,
  arabic: `${AMIRI_FONT}, serif`,
} as const;

export const NIB2_MOTION = {
  fadeFrames: 12,
  springCalm: { damping: 18, stiffness: 110, mass: 1 },
  springSnappy: { damping: 15, stiffness: 150, mass: 0.9 },
  easeInOut: Easing.inOut(Easing.cubic),
  easeOut: Easing.out(Easing.cubic),
} as const;

export const NIB2_ARABIC_STYLE = {
  fontFamily: NIB2_FONTS.arabic,
  direction: "rtl" as const,
  unicodeBidi: "isolate" as const,
  letterSpacing: 0,
  lineHeight: 1.9,
} as const;

export const NIB2_KITAB_COVERS = {
  husun: "images/cover_husun.jpg",
  tahafut: "images/cover_tahafut.jpg",
  tuhfatulMurid: "images/nabi-ibrahim/cover_tuhfatul_murid.jpg",
} as const;

export interface Nib2SceneDef {
  id: string;
  number: string;
  label: string;
  startSec: number;
  endSec: number;
  from: number;
  durationInFrames: number;
  isLight: boolean;
}

const makeScene = (
  id: string,
  number: string,
  label: string,
  startSec: number,
  endSec: number,
  isLight: boolean
): Nib2SceneDef => {
  const from = Math.round(startSec * NIB2_FPS);
  const to = Math.round(endSec * NIB2_FPS);
  return {
    id,
    number,
    label,
    startSec,
    endSec,
    from,
    durationInFrames: Math.max(1, to - from),
    isLight,
  };
};

export const NIB2_SCENES = {
  recap: makeScene("recap", "01 / 10", "Kilas Balik Part 1", 0.0, 12.6, false),
  sainsModern: makeScene("sainsModern", "02 / 10", "Tantangan Sains Modern", 12.6, 27.1, false),
  bioluminesensi: makeScene("bioluminesensi", "03 / 10", "Bioluminesensi vs Oksidasi", 27.1, 44.0, true),
  termodinamika: makeScene("termodinamika", "04 / 10", "Membakar vs Membeku", 44.0, 55.8, true),
  levelDalam: makeScene("levelDalam", "05 / 10", "Satu Level Lebih Dalam", 55.8, 78.2, false),
  konstanta: makeScene("konstanta", "06 / 10", "Batas Konstanta Fisika", 78.2, 105.6, false),
  tigaKitab: makeScene("tigaKitab", "07 / 10", "Prinsip Akidah Ahlussunnah", 105.6, 118.2, true),
  kaidahKalam: makeScene("kaidahKalam", "08 / 10", "Kaidah Imam Al-Ghazali", 118.2, 139.8, true),
  sunnatullah: makeScene("sunnatullah", "09 / 10", "Sunnatullah & Khariqul 'Adah", 139.8, 164.2, true),
  penutup: makeScene("penutup", "10 / 10", "Kesimpulan Akhir", 164.2, 173.51, false),
  endCard: makeScene("endCard", "TAMAT", "Rujukan Utama • 3 Kitab", 173.51, 176.1, true),
} as const;

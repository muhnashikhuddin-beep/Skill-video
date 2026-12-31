import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";
import { Easing } from "remotion";

const { fontFamily: interFontFamily } = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

loadInter("italic", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

const { fontFamily: loraFontFamily } = loadLora("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

loadLora("italic", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});

const { fontFamily: amiriFontFamily } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

export const AP6_AUDIO_PATH = "audio/amar-6.wav";
export const AP6_AUDIO_DURATION_SEC = 80.55;
export const AP6_TAIL_SEC = 2.45;
export const AP6_TOTAL_DURATION_SEC = AP6_AUDIO_DURATION_SEC + AP6_TAIL_SEC; // 83.00s

export const AP6_CANVAS = {
  id: "AmmarPart6-2D",
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: AP6_TOTAL_DURATION_SEC,
  totalFrames: Math.round(AP6_TOTAL_DURATION_SEC * 30), // 2490 frames
} as const;

/** Safe zone vertikal YouTube Shorts / Instagram Reels sesuai 2d-edukasi.md */
export const AP6_SAFE_ZONE = {
  top: 160,
  bottom: 280,
  left: 80,
  right: 80,
  contentWidth: AP6_CANVAS.width - 160, // 920px
  contentHeight: AP6_CANVAS.height - 440, // 1480px
  subtitleReserve: 170,
} as const;

/** Palet editorial minimalis kontras tinggi sesuai 2d-edukasi.md */
export const AP6_COLORS = {
  bg: "#F7F4EE",
  text: "#1E1D1B",
  accent: "#2C5E4F",
  highlight: "#C8A96B",
  // Turunan warna editorial & tanah/bata Madinah-Badar
  surface: "#FDFCF9",
  surfaceMuted: "#EFEAE0",
  border: "#DDD6C7",
  borderStrong: "#C4B9A3",
  textSecondary: "#57524A",
  accentSoft: "#E3ECE8",
  highlightSoft: "#F5EEE0",
  highlightText: "#7B5C20",
  clay: "#B36A43",
  clayDark: "#7F4526",
  claySoft: "#F3E4DA",
  sand: "#E3D3B3",
  sandDark: "#BFA576",
  dust: "#D9C7A3",
  danger: "#8B2D26",
  dangerSoft: "#F5E2DF",
  skinLight: "#D7A984",
  skinWarm: "#C7926A",
  skinDeep: "#7E5035",
  robeSage: "#365B4F",
  robeCream: "#EDE6D6",
  robeSand: "#D6C5A4",
  robeBrown: "#6B4F37",
  iron: "#3F3D39",
  skyWarm: "#EFE6D4",
} as const;

export const AP6_FONTS = {
  serif: `Georgia, ${loraFontFamily}, "Liberation Serif", "DejaVu Serif", serif`,
  sans: `${interFontFamily}, "Segoe UI", system-ui, -apple-system, sans-serif`,
  arabic: `${amiriFontFamily}, "Noto Naskh Arabic", "DejaVu Sans", serif`,
} as const;

export const AP6_FONT_SIZES = {
  kicker: 23,
  label: 26,
  subtitle: 34,
  bodyCompact: 30,
  body: 34,
  bodyLarge: 40,
  arabicLarge: 58,
  arabicMedium: 48,
  title: 56,
  hookTitle: 66,
} as const;

export const AP6_ARABIC_STYLE = {
  fontFamily: AP6_FONTS.arabic,
  direction: "rtl" as const,
  unicodeBidi: "isolate" as const,
  lineHeight: 1.9,
  letterSpacing: 0,
};

/**
 * 7 adegan animasi 2D + kartu penutup Bersambung.
 * Seluruh batas selaras dengan jeda RMS dari public/audio/amar-6.wav (80,55 detik).
 */
export const AP6_SCENES = {
  hook: {
    id: "hook",
    number: "01",
    label: "1 Bata vs 2 Bata",
    from: 0,
    durationInFrames: 218, // 0.00 -> 7.25s
  },
  masjid: {
    id: "masjid",
    number: "02",
    label: "Masjid Nabawi · 1 H",
    from: 218,
    durationInFrames: 307, // 7.25 -> 17.50s
  },
  nubuat: {
    id: "nubuat",
    number: "03",
    label: "Nubuat Agung",
    from: 525,
    durationInFrames: 675, // 17.50 -> 40.00s
  },
  badar: {
    id: "badar",
    number: "04",
    label: "Perang Badar · 2 H",
    from: 1200,
    durationInFrames: 324, // 40.00 -> 50.80s
  },
  kabar: {
    id: "kabar",
    number: "05",
    label: "Kabar untuk Ammar",
    from: 1524,
    durationInFrames: 375, // 50.80 -> 63.30s
  },
  bilal: {
    id: "bilal",
    number: "06",
    label: "Bersama Bilal & Anshar",
    from: 1899,
    durationInFrames: 231, // 63.30 -> 71.00s
  },
  waktu: {
    id: "waktu",
    number: "07",
    label: "Puluhan Tahun Berlalu",
    from: 2130,
    durationInFrames: 200, // 71.00 -> 77.67s
  },
  endCard: {
    id: "endcard",
    number: "07",
    label: "Bersambung",
    from: 2318, // 77.27s (crossfade halus 12 frame di akhir "Simpan video ini")
    durationInFrames: 172, // 77.27 -> 83.00s (hold ~2,45 detik setelah audio selesai)
  },
} as const;

export const AP6_TOTAL_SCENES = "07";
export const AP6_END_CARD_START_SEC = AP6_SCENES.endCard.from / AP6_CANVAS.fps;

export const AP6_MOTION = {
  easeOut: Easing.out(Easing.cubic),
  easeInOut: Easing.inOut(Easing.cubic),
  springCalm: {
    damping: 200,
    stiffness: 120,
    mass: 1,
  },
  springPop: {
    damping: 18,
    stiffness: 160,
    mass: 0.9,
  },
  fadeFrames: 12,
} as const;

export const AP6_REFERENCE_KITABS = [
  {
    title: "Musnad Ahmad",
    author: "Imam Ahmad bin Hanbal",
  },
  {
    title: "Al-Bidayah wan-Nihayah",
    author: "Ibnu Katsir",
  },
  {
    title: "Ath-Thabaqat al-Kubra",
    author: "Ibnu Sa‘ad",
  },
  {
    title: "Al-Isti‘ab fi Ma‘rifat al-Ashab",
    author: "Ibnu ‘Abd al-Barr",
  },
] as const;

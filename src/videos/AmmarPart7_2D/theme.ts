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

export const AP7_AUDIO_PATH = "audio/amar-7.wav";
export const AP7_AUDIO_DURATION_SEC = 80.96;
export const AP7_TAIL_SEC = 2.54;
export const AP7_TOTAL_DURATION_SEC = AP7_AUDIO_DURATION_SEC + AP7_TAIL_SEC; // 83.50s

export const AP7_CANVAS = {
  id: "AmmarPart7-2D",
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: AP7_TOTAL_DURATION_SEC,
  totalFrames: Math.round(AP7_TOTAL_DURATION_SEC * 30), // 2505 frames
} as const;

/** Safe zone vertikal YouTube Shorts / Instagram Reels sesuai 2d-edukasi.md */
export const AP7_SAFE_ZONE = {
  top: 160,
  bottom: 280,
  left: 80,
  right: 80,
  contentWidth: AP7_CANVAS.width - 160, // 920px
  contentHeight: AP7_CANVAS.height - 440, // 1480px
  subtitleReserve: 170,
} as const;

/** Palet editorial minimalis kontras tinggi — senada Part 6 dengan nuansa senja Shiffin */
export const AP7_COLORS = {
  bg: "#F7F4EE",
  text: "#1E1D1B",
  accent: "#2C5E4F",
  highlight: "#C8A96B",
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
  duskTop: "#222A35",
  duskMid: "#4F4649",
  duskAmber: "#C7834D",
  duskGold: "#F5D793",
  twilightSky: "#2C3A47",
  cream: "#FFF9EC",
  robeBrown: "#6B4F37",
} as const;

export const AP7_FONTS = {
  serif: `Georgia, ${loraFontFamily}, "Liberation Serif", "DejaVu Serif", serif`,
  sans: `${interFontFamily}, "Segoe UI", system-ui, -apple-system, sans-serif`,
  arabic: `${amiriFontFamily}, "Noto Naskh Arabic", "DejaVu Sans", serif`,
} as const;

export const AP7_FONT_SIZES = {
  kicker: 23,
  label: 26,
  subtitle: 34,
  bodyCompact: 30,
  body: 34,
  bodyLarge: 40,
  arabicLarge: 58,
  arabicMedium: 48,
  title: 56,
  hookTitle: 64,
} as const;

export const AP7_ARABIC_STYLE = {
  fontFamily: AP7_FONTS.arabic,
  direction: "rtl" as const,
  unicodeBidi: "isolate" as const,
  lineHeight: 1.9,
  letterSpacing: 0,
};

/**
 * 7 adegan animasi 2D + kartu penutup Tamat (Seri Ammar Part 1–7).
 * Seluruh batas selaras dengan jeda RMS dari public/audio/amar-7.wav (80,96 detik).
 */
export const AP7_SCENES = {
  hook: {
    id: "hook",
    number: "01",
    label: "Seteguk Susu di Shiffin",
    from: 0,
    durationInFrames: 240, // 0.00 -> 8.00s
  },
  usia: {
    id: "usia",
    number: "02",
    label: "Tahun 37 H · >90 Tahun",
    from: 240,
    durationInFrames: 353, // 8.00 -> 19.77s
  },
  senja: {
    id: "senja",
    number: "03",
    label: "Senja & Semangkuk Susu",
    from: 593,
    durationInFrames: 306, // 19.77 -> 29.97s
  },
  hadisSusu: {
    id: "hadisSusu",
    number: "04",
    label: "Sabda Tentang Susu",
    from: 899,
    durationInFrames: 615, // 29.97 -> 50.47s
  },
  takbir: {
    id: "takbir",
    number: "05",
    label: "Allahu Akbar",
    from: 1514,
    durationInFrames: 444, // 50.47 -> 65.27s
  },
  syahid: {
    id: "syahid",
    number: "06",
    label: "Gugur Syahid",
    from: 1958,
    durationInFrames: 238, // 65.27 -> 73.20s
  },
  doaCta: {
    id: "doaCta",
    number: "07",
    label: "Rahimahumullah",
    from: 2196,
    durationInFrames: 189, // 73.20 -> 79.50s
  },
  endCard: {
    id: "endcard",
    number: "07",
    label: "Tamat",
    from: 2373, // 79.10s (crossfade 12 frame di akhir "terus dikenang")
    durationInFrames: 132, // 79.10 -> 83.50s (hold ~2,54 detik setelah audio selesai)
  },
} as const;

export const AP7_TOTAL_SCENES = "07";
export const AP7_END_CARD_START_SEC = AP7_SCENES.endCard.from / AP7_CANVAS.fps;

export const AP7_MOTION = {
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

export const AP7_REFERENCE_KITABS = [
  {
    title: "Musnad Ahmad",
    author: "Imam Ahmad bin Hanbal",
  },
  {
    title: "Ath-Thabaqat al-Kubra",
    author: "Ibnu Sa‘ad",
  },
  {
    title: "Shifat ash-Shafwah",
    author: "Ibnul Jauzi",
  },
  {
    title: "Al-Bidayah wan-Nihayah",
    author: "Ibnu Katsir",
  },
] as const;

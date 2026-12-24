import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Easing } from "remotion";

/**
 * Muat Google Fonts lewat @remotion/google-fonts agar terjamin siap sebelum render frame.
 */
const { fontFamily: interFontFamily } = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

loadInter("italic", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const { fontFamily: amiriFontFamily } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

/**
 * Sistem desain terpusat untuk video edukasi "Dalil & Tata Cara Shalat Gerhana Matahari".
 * Mengacu pada storyboard.md dan .agent/skills/edu-short-video/skill.md (Light Mode 60-30-10).
 */
export const CANVAS = {
  id: "ShalatGerhana",
  width: 1080,
  height: 1920,
  fps: 30,
  totalFrames: 1800, // 60 detik @ 30 fps
} as const;

export const SAFE_ZONE = {
  top: 120,
  right: 72,
  bottom: 200,
  left: 72,
  contentWidth: CANVAS.width - 72 - 72, // 936px
  contentHeight: CANVAS.height - 120 - 200, // 1600px
} as const;

export const COLORS = {
  // 60% Latar (kertas hangat lembut)
  background: "#F7F4EE",
  surface: "#FFFFFF",
  surfaceSubtle: "#F1F5F9",
  // 30% Teks & garis utama
  textPrimary: "#1E293B",
  textSecondary: "#64748B",
  lineSubtle: "#CBD5E1",
  borderLight: "#E2E8F0",
  // 10% Aksen tunggal
  accent: "#2563EB",
  accentSoft: "#DBEAFE",
  // Khusus indikator cahaya / matahari
  sun: "#D97706",
  sunSoft: "#FEF3C7",
  // Bayangan bulan (turunan slate gelap)
  moonShadow: "#0F172A",
} as const;

export const FONTS = {
  sans: `${interFontFamily}, "SF Pro Display", "Segoe UI", system-ui, -apple-system, sans-serif`,
  arabic: `${amiriFontFamily}, "Noto Naskh Arabic", "DejaVu Sans", serif`,
  mono: '"JetBrains Mono", "SF Mono", "Menlo", monospace',
} as const;

/**
 * Standar ukuran tipografi.
 * Larangan keras dari skill.md: tidak boleh ada teks di bawah 36px.
 */
export const FONT_SIZES = {
  label: 36, // Minimum absolut sesuai skill.md
  bodyCompact: 38,
  body: 42, // Standar teks isi: 38–44px
  bodyLarge: 44,
  arabicQuote: 52,
  title: 68, // Standar judul adegan: 64–72px
  hookTitle: 72,
} as const;

export const FONT_WEIGHTS = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export const LINE_HEIGHTS = {
  title: 1.15,
  body: 1.35,
  arabic: 1.9,
  label: 1.2,
} as const;

/**
 * Gaya standar untuk seluruh teks Arab / hadis menggunakan Amiri.
 */
export const ARABIC_TEXT_STYLE = {
  fontFamily: FONTS.arabic,
  direction: "rtl",
  lineHeight: LINE_HEIGHTS.arabic,
  letterSpacing: 0,
} as const;

/**
 * Rentang frame 6 adegan sesuai storyboard.md.
 * Total: 180 + 360 + 480 + 360 + 240 + 180 = 1800 frame (60 detik) tanpa celah hitam.
 */
export const SCENES = {
  hook: {
    id: "hook",
    number: "01",
    label: "Hook",
    from: 0,
    durationInFrames: 180, // 00:00 – 00:06
  },
  hukumDalil: {
    id: "hukum-dalil",
    number: "02",
    label: "Hukum & Dalil",
    from: 180,
    durationInFrames: 360, // 00:06 – 00:18
  },
  strukturRakaat: {
    id: "struktur-rakaat",
    number: "03",
    label: "Struktur 1 Rakaat",
    from: 540,
    durationInFrames: 480, // 00:18 – 00:34
  },
  tingkatanBacaan: {
    id: "tingkatan-bacaan",
    number: "04",
    label: "3 Tingkatan",
    from: 1020,
    durationInFrames: 360, // 00:34 – 00:46
  },
  ketentuanPenting: {
    id: "ketentuan-penting",
    number: "05",
    label: "Ketentuan Penting",
    from: 1380,
    durationInFrames: 240, // 00:46 – 00:54
  },
  penutup: {
    id: "penutup",
    number: "06",
    label: "Penutup",
    from: 1620,
    durationInFrames: 180, // 00:54 – 01:00
  },
} as const;

export const TOTAL_SCENES = "06";

/**
 * Konfigurasi animasi tenang dan presisi (tanpa bounce agresif).
 */
export const MOTION = {
  easeOutCubic: Easing.out(Easing.cubic),
  easeInOutCubic: Easing.inOut(Easing.cubic),
  springCalm: {
    damping: 200,
    stiffness: 120,
    mass: 1,
  },
  fadeFrames: 14,
} as const;

/**
 * Estimasi kecepatan baca voiceover (~2,5 kata/detik) saat audio belum tersedia.
 * TODO: sync audio ketika public/audio/voiceover.mp3 sudah tersedia.
 */
export const VOICEOVER_WORDS_PER_SEC = 2.5;
export const estimateFramesForWords = (wordCount: number): number =>
  Math.ceil((wordCount / VOICEOVER_WORDS_PER_SEC) * CANVAS.fps);

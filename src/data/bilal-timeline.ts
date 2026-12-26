/**
 * Timeline presisi untuk video edukasi vertikal "Bilal bin Rabah"
 * Disinkronkan langsung dengan audio: public/audio/bilal-narasi.wav (126.18 detik)
 * Total durasi video termasuk end-card rujukan (3.00 detik): 129.20 detik (3876 frame @ 30 FPS).
 */

export const BILAL_FPS = 30;
export const BILAL_AUDIO_SEC = 126.18;
export const BILAL_END_CARD_START_SEC = 126.18;
export const BILAL_END_SEC = 129.2;
export const BILAL_TOTAL_FRAMES = Math.round(BILAL_END_SEC * BILAL_FPS); // 3876

export const CHAPTER_TRANSITION_SEC = 64.0;
export const CHAPTER_CROSSFADE_SEC = 0.6;
export const CLOSING_KABA_START_SEC = 117.0;

export const CHAPTER1_LABEL = "CHAPTER 1 • SEJARAH BILAL BIN RABAH";
export const CHAPTER1_FOOTER =
  "Sumber: Sirah Ibnu Hisyam, Nurul Yaqin, ar-Rahiq al-Makhtum";

export const CHAPTER2_LABEL = "CHAPTER 2 • FIQHUS SIRAH";
export const CHAPTER2_TITLE = "Dari Siksaan Menuju Kemuliaan";
export const CHAPTER2_FOOTER =
  "Sumber: Fiqhus Sirah (al-Buthi), Nurul Yaqin, ar-Rahiq al-Makhtum";

export type BilalSceneId =
  | "opening"
  | "stone"
  | "ahad"
  | "rope"
  | "liberation";

export interface BilalChapter1Scene {
  id: BilalSceneId;
  start: number;
  end: number;
  src: string;
  motion: "zoom-in" | "zoom-out" | "pan-right" | "pan-left";
  /** Filter tambahan halus agar nada hangat cat air tetap seragam */
  filter?: string;
}

export const CHAPTER1_SCENES: BilalChapter1Scene[] = [
  {
    id: "opening",
    start: 0.0,
    end: 10.2,
    src: "images/bilal/01-makkah-sun.jpg",
    motion: "zoom-in",
    filter: "contrast(1.03) saturate(1.05) brightness(0.95)",
  },
  {
    id: "stone",
    start: 10.2,
    end: 26.95,
    src: "images/bilal/02-stone-heat.jpg",
    motion: "zoom-in",
    filter: "contrast(1.06) saturate(1.06) brightness(0.92)",
  },
  {
    id: "ahad",
    start: 26.95,
    end: 34.9,
    src: "images/bilal/03-ahad-light.jpg",
    motion: "zoom-out",
    filter: "contrast(1.04) saturate(1.08) brightness(0.98)",
  },
  {
    id: "rope",
    start: 34.9,
    end: 57.15,
    src: "images/bilal/04-makkah-valley.png",
    motion: "pan-right",
    filter: "sepia(0.22) contrast(1.04) brightness(0.88) saturate(0.95)",
  },
  {
    id: "liberation",
    start: 57.15,
    end: 64.6,
    src: "images/bilal/05-liberation-path.png",
    motion: "zoom-out",
    filter: "sepia(0.1) contrast(1.02) brightness(0.97) saturate(1.04)",
  },
];

export interface Chapter1SubtitleCue {
  id: string;
  start: number;
  end: number;
  lead?: string;
  hero?: string;
  follow?: string;
  /** Posisi lembut di area atas/tengah yang lapang */
  position?: "top-left" | "top-center" | "center";
  /** Teks Arab opsional (mis. أَحَدٌ، أَحَدٌ) */
  arabic?: string;
}

export const CHAPTER1_CUES: Chapter1SubtitleCue[] = [
  {
    id: "c1-01",
    start: 0.18,
    end: 2.95,
    lead: "Di bawah terik matahari",
    hero: "Makkah",
    position: "top-left",
  },
  {
    id: "c1-02",
    start: 3.12,
    end: 4.7,
    lead: "Seorang sahabat mulia",
    hero: "Bilal bin Rabah",
    position: "top-left",
  },
  {
    id: "c1-03",
    start: 4.78,
    end: 6.95,
    lead: "Seorang budak",
    hero: "tanpa pelindung",
    position: "top-left",
  },
  {
    id: "c1-04",
    start: 7.08,
    end: 10.1,
    lead: "Ditelentangkan di atas",
    hero: "pasir membara",
    position: "top-left",
  },
  {
    id: "c1-05",
    start: 10.6,
    end: 14.2,
    lead: "Dadanya ditindih",
    hero: "Batu Besar",
    follow: "oleh majikannya sendiri",
    position: "top-left",
  },
  {
    id: "c1-06",
    start: 14.35,
    end: 16.05,
    lead: "Majikannya bernama",
    hero: "Umayyah bin Khalaf",
    position: "top-left",
  },
  {
    id: "c1-07",
    start: 16.22,
    end: 19.1,
    lead: "Pemuka Quraisy yang",
    hero: "memusuhi Islam",
    position: "top-left",
  },
  {
    id: "c1-08",
    start: 19.62,
    end: 23.9,
    lead: "Umayyah mengancam:",
    hero: "mati",
    follow: "atau ingkari Muhammad",
    position: "top-left",
  },
  {
    id: "c1-09",
    start: 24.02,
    end: 26.8,
    lead: "Dan sembahlah",
    hero: "Lata serta Uzza",
    position: "top-left",
  },
  {
    id: "c1-10",
    start: 27.38,
    end: 30.45,
    lead: "Dengan nafas tersengal,",
    follow: "Bilal hanya mengulang…",
    position: "top-center",
  },
  {
    id: "c1-11-ahad",
    start: 30.65,
    end: 34.75,
    arabic: "أَحَدٌ، أَحَدٌ",
    follow: "Yang Maha Esa",
    position: "center",
  },
  {
    id: "c1-12",
    start: 35.38,
    end: 38.9,
    lead: "Tak cukup di situ.",
    hero: "Tali diikatkan",
    follow: "di lehernya",
    position: "top-left",
  },
  {
    id: "c1-13",
    start: 39.02,
    end: 42.65,
    lead: "Diserahkan kepada",
    hero: "anak-anak Makkah",
    position: "top-left",
  },
  {
    id: "c1-14",
    start: 42.75,
    end: 46.1,
    lead: "Ditarik & dipermainkan menyusuri",
    hero: "jalanan & bukit-bukit",
    position: "top-left",
  },
  {
    id: "c1-15",
    start: 46.22,
    end: 49.45,
    lead: "Hingga jejak tali itu",
    follow: "membekas di lehernya",
    position: "top-left",
  },
  {
    id: "c1-16",
    start: 49.88,
    end: 54.45,
    lead: "Di tengah perih dan hinaan,",
    hero: "lisannya tak berubah",
    position: "top-left",
  },
  {
    id: "c1-17-ahad2",
    start: 54.68,
    end: 57.0,
    lead: "Tetap menggemakan",
    hero: "Ahad, Ahad",
    arabic: "أَحَدٌ، أَحَدٌ",
    position: "top-center",
  },
  {
    id: "c1-18",
    start: 57.6,
    end: 60.4,
    lead: "Akhirnya datang",
    hero: "Abu Bakar",
    position: "top-left",
  },
  {
    id: "c1-19",
    start: 60.45,
    end: 63.8,
    lead: "Menebus dan",
    hero: "Memerdekakan Bilal",
    follow: "semata karena Allah",
    position: "top-left",
  },
];

export interface LessonCardData {
  id: string;
  number: string;
  title: string;
  arabic: string;
  description: string;
  appearAt: number;
}

export const CHAPTER2_CARDS: LessonCardData[] = [
  {
    id: "card-01",
    number: "01",
    title: "Kaum Tertindas & Merdeka Batin",
    arabic: "تَحَرُّرُ الْقَلْبِ",
    description: "Tidak tersandera jabatan, lebih siap menyambut iman.",
    appearAt: 70.85,
  },
  {
    id: "card-02",
    number: "02",
    title: "Ujian Penyaring Iman",
    arabic: "اَلِابْتِلَاءُ وَالتَّمْحِيْصُ",
    description:
      "Bukan tanda kalah, melainkan angsuran menuju pertolongan Allah.",
    appearAt: 79.3,
  },
  {
    id: "card-03",
    number: "03",
    title: "Tak Ada Pengorbanan yang Sia-sia",
    arabic: "الْأَذَانُ فَوْقَ الْكَعْبَةِ",
    description:
      "Dari bisikan 'Ahad' di pasir panas ke gema adzan di atas Ka'bah.",
    appearAt: 104.8,
  },
];

export const SURAH_ANKABUT = {
  start: 86.65,
  arabicStart: 90.2,
  translationStart: 96.95,
  end: 104.45,
  label: "SURAH AL-'ANKABUT • AYAT 2",
  arabic:
    "أَحَسِبَ النَّاسُ أَنْ يُتْرَكُوا أَنْ يَقُولُوا آمَنَّا وَهُمْ لَا يُفْتَنُونَ",
  translation:
    '"Apakah manusia mengira akan dibiarkan berkata, kami telah beriman, sementara mereka tidak diuji?"',
} as const;

export const CLOSING_KABA = {
  start: 117.0,
  arabicStart: 118.4,
  subStart: 118.7,
  laIlahaStart: 122.0,
  end: 126.18,
  arabicLine1: "اللَّهُ أَكْبَرُ • اللَّهُ أَكْبَرُ",
  arabicLine2: "لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ",
  subLine1: "Allahu Akbar, Allahu Akbar",
  subLine2: "La ilaha illallah, Muhammad Rasulullah",
} as const;

export interface ReferenceKitab {
  title: string;
  author: string;
}

export const REFERENCE_KITABS: ReferenceKitab[] = [
  {
    title: "Fiqhus Sirah an-Nabawiyyah",
    author: "Syekh Dr. Muhammad Sa'id Ramadhan al-Buthi",
  },
  {
    title: "Nurul Yaqin fi Sirati Sayyidil Mursalin",
    author: "Syekh Muhammad al-Khudhari Bek",
  },
  {
    title: "ar-Rahiq al-Makhtum",
    author: "Syekh Shafiyyurrahman al-Mubarakfuri",
  },
  {
    title: "as-Sirah an-Nabawiyyah (Sirah Ibnu Hisyam)",
    author: "Ibnu Hisyam",
  },
  {
    title: "Ma'alim at-Tanzil (Tafsir al-Baghawi)",
    author: "al-Baghawi",
  },
];

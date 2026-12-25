export interface IltifatTiming {
  hasAudio: boolean;
  audioPath: string;
  fps: number;
  durationSeconds?: number;
  totalFrames: number;
  marks: number[];
  method?: string;
  sourceFile?: string | null;
}

export interface IltifatSyaratItem {
  number: string;
  title: string;
  arabic: string;
  description: string;
}

export interface IltifatPattern {
  id: number;
  direction: string;
  source: string;
  syahid: string;
  asal: string;
  beralih: string;
  note: string;
}

export const ILTIFAT_COLORS = {
  // 60% — Aged crumpled parchment paper ("kertas lucek") & warm cream surfaces
  bg: "#EAE0CC",
  surface: "#F6EFE1",
  border: "#CEC0A6",
  borderStrong: "#B8A789",

  // 30% — Rich warm charcoal ink & muted olive-sepia secondary text
  ink: "#23201B",
  inkMuted: "#5C5447",

  // 10% — Calm emerald accent for active iltifat
  emerald: "#185549",
  emeraldSoft: "#DFEAE5",
  emeraldBorder: "#A9C4B9",

  // Warm amber accent specifically for original form (muqtadha al-zhahir)
  amber: "#8A5B1E",
  amberSoft: "#F1E4CC",
  amberBorder: "#D2B88C",
} as const;

export const ILTIFAT_HEADER = {
  left: "ILMU BALAGHAH • MA'ANI",
  right: "AL-ILTIFAT",
} as const;

export const ILTIFAT_FOOTER = {
  left: "Rujukan: al-Idhah, Mukhtashar al-Ma'ani, Jawahirul Balaghah",
  right: "9:16 • 30 FPS",
} as const;

export const ILTIFAT_SCENE_1 = {
  badge: "PEMBUKA • QS. AL-FATIHAH: 4–5",
  ayah1: "مَالِكِ يَوْمِ الدِّينِ ﴿٤﴾",
  ayah2: "إِيَّاكَ نَعْبُدُ ﴿٥﴾",
  pillFromArabic: "الْغَيْبَةُ",
  pillFromLabel: "“Dia”",
  pillToArabic: "الْخِطَابُ",
  pillToLabel: "“Engkau”",
  caption: "Perpindahan sudut pandang inilah yang disebut al-Iltifat.",
} as const;

export const ILTIFAT_SCENE_2 = {
  badge: "PENGERTIAN & POSISI BAB",
  titleArabic: "الِالْتِفَاتُ",
  meaning: "Secara bahasa: menoleh kanan ke kiri atau sebaliknya",
  referenceArabic: "مِنِ الْتِفَاتِ الْإِنْسَانِ عَنْ يَمِينِهِ إِلَى شِمَالِهِ",
  nodes: {
    top: { arabic: "التَّكَلُّمُ", label: "Aku / Kami" },
    right: { arabic: "الْخِطَابُ", label: "Kamu / Engkau" },
    left: { arabic: "الْغَيْبَةُ", label: "Dia / Mereka" },
  },
  umbrellaLabel: "PAYUNG TEORI DI DURUSUL BALAGHAH",
  umbrellaArabic: "خِلَافُ مُقْتَضَى الظَّاهِرِ",
  umbrellaNote: "Tersentuh pada bab Adhrub al-Khabar dan al-Qashr.",
} as const;

export const ILTIFAT_SCENE_3 = {
  badge: "TIGA SYARAT SAH ILTIFAT",
  title: "Tidak semua ganti dhamir itu iltifat",
  items: [
    {
      number: "01",
      title: "Satu Rujukan",
      arabic: "اتِّحَادُ الْمَرْجِعِ",
      description: "Kedua pola harus menunjuk entitas/pihak yang sama.",
    },
    {
      number: "02",
      title: "Pola Asal Tertulis di Lafaz",
      arabic: "تَطَاوَلَ لَيْلُكَ بِالْأَثْمُدِ",
      description: "Syarat jumhur. Imam al-Sakkaki cukup di benak.",
    },
    {
      number: "03",
      title: "Menyalahi Alur Lahiriah",
      arabic: "أَنَا زَيْدٌ • يَا أَيُّهَا الَّذِينَ آمَنُوا • وَإِيَّاكَ نَسْتَعِينُ",
      description:
        "Bukan iltifat: susunan nahwu biasa atau lanjutan yang sudah stabil.",
    },
  ] satisfies IltifatSyaratItem[],
} as const;

export const ILTIFAT_PATTERNS: IltifatPattern[] = [
  {
    id: 1,
    direction: "Takallum → Khithab",
    source: "QS. Ya Sin: 22",
    syahid: "وَمَا لِيَ لَا أَعْبُدُ الَّذِي فَطَرَنِي وَإِلَيْهِ تُرْجَعُونَ",
    asal: "وَإِلَيْهِ أَرْجِعُ",
    beralih: "تُرْجَعُونَ",
    note: "Orang pertama beralih menyapa langsung orang kedua.",
  },
  {
    id: 2,
    direction: "Takallum → Ghaibah",
    source: "QS. Al-Kautsar: 1–2",
    syahid: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ﴿١﴾ فَصَلِّ لِرَبِّكَ وَانْحَرْ ﴿٢﴾",
    asal: "فَصَلِّ لَنَا",
    beralih: "لِرَبِّكَ",
    note: 'Menyebut "Tuhanmu" untuk menegaskan makna rububiyyah.',
  },
  {
    id: 3,
    direction: "Khithab → Takallum",
    source: "Syair 'Alqamah",
    syahid: "طَحَا بِكَ قَلْبٌ فِي الْحِسَانِ طَرُوبُ ۞ يُكَلِّفُنِي لَيْلَى",
    asal: "يُكَلِّفُكَ",
    beralih: "يُكَلِّفُنِي",
    note: 'Menyapa diri sendiri lalu kembali ke "aku".',
  },
  {
    id: 4,
    direction: "Khithab → Ghaibah",
    source: "QS. Yunus: 22",
    syahid: "حَتَّىٰ إِذَا كُنْتُمْ فِي الْفُلْكِ وَجَرَيْنَ بِهِمْ",
    asal: "وَجَرَيْنَ بِكُمْ",
    beralih: "بِهِمْ",
    note: 'Dari sapaan langsung "kalian" beralih ke "mereka".',
  },
  {
    id: 5,
    direction: "Ghaibah → Takallum",
    source: "QS. Fathir: 9",
    syahid: "وَاللَّهُ الَّذِي أَرْسَلَ الرِّيَاحَ فَتُثِيرُ سَحَابًا فَسُقْنَاهُ",
    asal: "فَسَاقَهُ",
    beralih: "فَسُقْنَاهُ",
    note: 'Menonjolkan keagungan qudrah dengan "Kami".',
  },
  {
    id: 6,
    direction: "Ghaibah → Khithab",
    source: "QS. Al-Fatihah: 4–5",
    syahid: "مَالِكِ يَوْمِ الدِّينِ ﴿٤﴾ إِيَّاكَ نَعْبُدُ ﴿٥﴾",
    asal: "إِيَّاهُ نَعْبُدُ",
    beralih: "إِيَّاكَ",
    note: "Puncak pujian mendorong dialog langsung tatap muka.",
  },
];

export const ILTIFAT_SCENE_10 = {
  badge: "FAIDAH BALAGHAH & PENUTUP",
  mainLabel: "FAIDAH UMUM",
  mainArabic: "تَطْرِيَةٌ لِنَشَاطِ السَّامِعِ وَإِيقَاظٌ لِلْإِصْغَاءِ",
  mainNote: "Menyegarkan semangat & membangkitkan fokus menyimak.",
  leftCard: {
    source: "AL-FATIHAH: 4–5",
    arabic: "إِيَّاكَ",
    note: "Pujian memuncak → dialog langsung dengan hati hadir.",
  },
  rightCard: {
    source: "AL-KAUTSAR: 1–2",
    arabic: "لِرَبِّكَ",
    note: "Bukan “لَنَا” → menegaskan makna rububiyyah.",
  },
  closingQuote:
    "“Saat kata ganti mendadak berpindah, berhentilah sejenak — di situlah iltifat sedang mengajak hatimu kembali hadir.”",
} as const;

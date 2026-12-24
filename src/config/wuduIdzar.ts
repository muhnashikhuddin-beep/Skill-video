import { CANVAS } from "./theme";

/**
 * Konfigurasi audio-first untuk komposisi dialog "WuduIdzar".
 *
 * Durasi audio asli public/audio/voiceover.wav (diukur langsung dari header WAV PCM):
 *   51.25 detik (1.230.000 sample @ 24.000 Hz, mono) -> 1538 frame @ 30 fps.
 *
 * Adegan pembuka (intro): 90 frame (3.00 detik @ 30 fps) tanpa suara dialog,
 * hanya diiringi efek gemericik air keran lembut (public/audio/air-wudu.wav).
 *
 * Adegan penutup (outro): 90 frame (3.00 detik @ 30 fps) setelah dialog selesai.
 *
 * Total durationInFrames = 90 + 1538 + 90 = 1718 frame (57.27 detik @ 30 fps).
 */
export const WUDU_FPS = CANVAS.fps; // 30
export const WUDU_INTRO_FRAMES = 90; // 3.00 detik
export const WUDU_DIALOG_AUDIO_SECONDS = 51.25;
export const WUDU_DIALOG_FRAMES = Math.ceil(WUDU_DIALOG_AUDIO_SECONDS * WUDU_FPS); // 1538
export const WUDU_OUTRO_FRAMES = 90; // 3.00 detik
export const WUDU_TOTAL_FRAMES =
  WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES + WUDU_OUTRO_FRAMES; // 1718

export type WuduSpeaker = "zainab" | "fatimah";

export interface DialogTurn {
  id: number;
  speaker: WuduSpeaker;
  /** Frame mulai relatif terhadap awal <Sequence from={90}> */
  fromFrame: number;
  /** Frame selesai relatif terhadap awal <Sequence from={90}> */
  toFrame: number;
  /** Teks dialog lengkap dengan dukungan potongan Arab inline */
  text: string;
  /** Potongan frasa pendek (maks 2 baris per tampilan) untuk subtitle dinamis */
  subtitleChunks: string[];
  /** Mode penyorotan diagram wajah SVG */
  diagramMode: "neutral" | "idzar" | "white-area" | "depth" | "summary";
  /** Indeks kartu rujukan kitab yang aktif/ditampilkan */
  showRefs: Array<"nihayah" | "mughni">;
}

export interface SubtitleSegment {
  text: string;
  speaker: WuduSpeaker;
  fromFrame: number;
  toFrame: number;
}

/**
 * Warna khusus komposisi WuduIdzar (tetap harmonis dengan palet kertas hangat Light Mode).
 */
export const WUDU_COLORS = {
  zainab: "#0F766E", // Teal tenang
  zainabDark: "#0B5852",
  zainabSoft: "#CCFBF1",
  zainabBorder: "#5EEAD4",
  fatimah: "#B45309", // Amber hangat
  fatimahDark: "#853B06",
  fatimahSoft: "#FEF3C7",
  fatimahBorder: "#FCD34D",
  water: "#0284C7", // Biru air lembut
  waterSoft: "#E0F2FE",
  skin: "#F4E2D1",
  skinShadow: "#E6CBB2",
  skinStroke: "#8C6D56",
  hijabFatimah: "#E8DDD0",
  hijabFatimahShade: "#D9CBB9",
  hijabZainab: "#D7E8E5",
  hijabZainabShade: "#BBD6D1",
  hairDark: "#4B3A2F",
  hairSoft: "#6B5546",
  idzarHighlight: "#0D9488",
  whiteAreaHighlight: "#0284C7",
  lipActive: "#C27C74",
  lipNeutral: "#9A6E61",
} as const;

/**
 * Titik pergantian pembicara disinkronkan dengan jeda hening (-35dBFS, durasi >= 0.65 detik)
 * pada public/audio/voiceover.wav terbaru (51.25 detik / 1538 frame):
 * - Jeda 1:  6.60s –  7.25s (tengah ~6.92s  -> frame 208)
 * - Jeda 2: 15.15s – 16.00s (tengah ~15.57s -> frame 467)
 * - Jeda 3: 27.65s – 28.55s (tengah ~28.10s -> frame 843)
 * - Jeda 4: 34.25s – 35.10s (tengah ~34.67s -> frame 1040)
 * - Jeda 5: 44.50s – 45.55s (tengah ~45.02s -> frame 1351)
 */
export const WUDU_DIALOG_TURNS: DialogTurn[] = [
  {
    id: 1,
    speaker: "zainab",
    fromFrame: 0,
    toFrame: 208,
    text: "Eh, Fatimah, tadi aku lihat pas wudu, rambut ati-atimu kok diselipkan ke belakang sih? Takut kena air, ya?",
    subtitleChunks: [
      "Eh, Fatimah, tadi aku lihat pas wudu,",
      "rambut ati-atimu kok diselipkan ke belakang sih?",
      "Takut kena air, ya?",
    ],
    diagramMode: "neutral",
    showRefs: [],
  },
  {
    id: 2,
    speaker: "fatimah",
    fromFrame: 208,
    toFrame: 467,
    text: "Oh, itu… iya, biar nggak basah aja, Nab. Soalnya aku kira itu udah masuk rambut kepala, jadi cukup diusap belakangan.",
    subtitleChunks: [
      "Oh, itu… iya, biar nggak basah aja, Nab.",
      "Soalnya aku kira itu udah masuk rambut kepala,",
      "jadi cukup diusap belakangan.",
    ],
    diagramMode: "neutral",
    showRefs: [],
  },
  {
    id: 3,
    speaker: "zainab",
    fromFrame: 467,
    toFrame: 843,
    text: "Nah, hati-hati, Fatimah. Rambut yang tumbuh sejajar daun telinga itu dalam fikih mazhab Syafi'i disebut الْعِذَارُ. Itu masih bagian dari wajah, beserta area putih di antara rambut itu dan telinga.",
    subtitleChunks: [
      "Nah, hati-hati, Fatimah.",
      "Rambut yang tumbuh sejajar daun telinga itu",
      "dalam fikih mazhab Syafi'i disebut الْعِذَارُ.",
      "Itu masih bagian dari wajah,",
      "beserta area putih di antara rambut itu dan telinga.",
    ],
    diagramMode: "white-area",
    showRefs: ["nihayah"],
  },
  {
    id: 4,
    speaker: "fatimah",
    fromFrame: 843,
    toFrame: 1040,
    text: "Jadi wajib dibasuh pas basuh wajah, ya? Kalau rambutnya agak tebal gimana, apa cukup bagian luarnya aja?",
    subtitleChunks: [
      "Jadi wajib dibasuh pas basuh wajah, ya?",
      "Kalau rambutnya agak tebal gimana,",
      "apa cukup bagian luarnya aja?",
    ],
    diagramMode: "idzar",
    showRefs: ["nihayah"],
  },
  {
    id: 5,
    speaker: "zainab",
    fromFrame: 1040,
    toFrame: 1351,
    text: "Nggak cukup luarnya. Khusus perempuan, الْعِذَارُ wajib dibasuh luar dan dalam sampai ke kulit di baliknya, walaupun lebat, selama masih di dalam batas wajah.",
    subtitleChunks: [
      "Nggak cukup luarnya.",
      "Khusus perempuan, الْعِذَارُ wajib dibasuh",
      "luar dan dalam sampai ke kulit di baliknya,",
      "walaupun lebat, selama masih di dalam batas wajah.",
    ],
    diagramMode: "depth",
    showRefs: ["nihayah", "mughni"],
  },
  {
    id: 6,
    speaker: "fatimah",
    fromFrame: 1351,
    toFrame: WUDU_DIALOG_FRAMES,
    text: "Oh, untung kamu ingetin, Nab. Aku ulang wudunya deh, biar airnya benar-benar sampai ke situ.",
    subtitleChunks: [
      "Oh, untung kamu ingetin, Nab.",
      "Aku ulang wudunya deh,",
      "biar airnya benar-benar sampai ke situ.",
    ],
    diagramMode: "summary",
    showRefs: ["nihayah", "mughni"],
  },
];

/**
 * Menghitung rentang waktu setiap potongan subtitle secara proporsional
 * terhadap panjang karakter di dalam [turn.fromFrame, turn.toFrame].
 */
export const buildTurnSubtitles = (turn: DialogTurn): SubtitleSegment[] => {
  const totalDuration = turn.toFrame - turn.fromFrame;
  const weights = turn.subtitleChunks.map((chunk) =>
    Math.max(8, chunk.replace(/\s+/g, "").length),
  );
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  let cursor = turn.fromFrame;
  return turn.subtitleChunks.map((text, idx) => {
    const isLast = idx === turn.subtitleChunks.length - 1;
    const span = isLast
      ? turn.toFrame - cursor
      : Math.round((weights[idx] / totalWeight) * totalDuration);
    const segment: SubtitleSegment = {
      text,
      speaker: turn.speaker,
      fromFrame: cursor,
      toFrame: cursor + Math.max(1, span),
    };
    cursor = segment.toFrame;
    return segment;
  });
};

export const WUDU_SUBTITLE_SEGMENTS: SubtitleSegment[] =
  WUDU_DIALOG_TURNS.flatMap(buildTurnSubtitles);

export interface KitabRef {
  key: "nihayah" | "mughni";
  titleAr: string;
  volumePageAr: string;
  arabicQuote: string;
  translation: string;
}

export const WUDU_KITAB_REFS: Record<"nihayah" | "mughni", KitabRef> = {
  nihayah: {
    key: "nihayah",
    titleAr: "نهاية المحتاج",
    volumePageAr: "ج ١ / ص ١٦٩",
    arabicQuote:
      "«وَمِنَ الْوَجْهِ مَا بَيْنَ الْعِذَارِ وَالأُذُنِ مِنَ الْبَيَاضِ ... وَعِذَارٍ، وَهُوَ الشَّعْرُ النَّابِتُ الْمُحَاذِي لِلأُذُنِ»",
    translation:
      "Termasuk bagian wajah ialah area putih di antara 'idzar dan telinga... dan 'idzar adalah rambut yang tumbuh sejajar dengan telinga.",
  },
  mughni: {
    key: "mughni",
    titleAr: "مغني المحتاج",
    volumePageAr: "ج ١ / ص ٩١",
    arabicQuote:
      "«وَخَرَجَ بِالرَّجُلِ الْمَرْأَةُ، فَيَجِبُ غَسْلُ ذَلِكَ مِنْهَا ظَاهِرًا وَبَاطِنًا وَإِنْ كَثُفَ»",
    translation:
      "Dikecualikan dari laki-laki adalah perempuan, maka wajib membasuhnya secara lahir dan batin meskipun lebat.",
  },
};

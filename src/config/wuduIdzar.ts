import { CANVAS } from "./theme";

/**
 * Konfigurasi audio-first untuk komposisi dialog "WuduIdzar".
 *
 * Durasi audio asli public/audio/voiceover.wav:
 *   48.48 detik (1.163.520 sample @ 24.000 Hz, mono) -> 1455 frame @ 30 fps.
 *
 * Adegan pembuka (intro): 90 frame (3.00 detik @ 30 fps) tanpa suara dialog,
 * hanya diiringi efek gemericik air keran lembut (public/audio/air-wudu.wav).
 *
 * Total durationInFrames = 90 + 1455 = 1545 frame (51.50 detik @ 30 fps).
 */
export const WUDU_FPS = CANVAS.fps; // 30
export const WUDU_INTRO_FRAMES = 90; // 3.00 detik
export const WUDU_DIALOG_AUDIO_SECONDS = 48.48;
export const WUDU_DIALOG_FRAMES = Math.ceil(WUDU_DIALOG_AUDIO_SECONDS * WUDU_FPS); // 1455
export const WUDU_TOTAL_FRAMES = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES; // 1545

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
  zainabSoft: "#CCFBF1",
  zainabBorder: "#5EEAD4",
  fatimah: "#B45309", // Amber hangat
  fatimahSoft: "#FEF3C7",
  fatimahBorder: "#FCD34D",
  water: "#0284C7", // Biru air lembut
  waterSoft: "#E0F2FE",
  skin: "#F3E3D3",
  skinStroke: "#9A7B65",
  hijabFatimah: "#E7DFD3",
  hijabZainab: "#DCEAE7",
  hairDark: "#4A3A30",
  idzarHighlight: "#0D9488",
  whiteAreaHighlight: "#0284C7",
} as const;

/**
 * Titik pergantian pembicara disinkronkan dengan jeda RMS asli
 * pada public/audio/voiceover.wav (ambang senyap >= 0.65 detik):
 * - Jeda 1:  5.80s –  6.65s (tengah ~6.23s  -> frame 187)
 * - Jeda 2: 13.80s – 14.55s (tengah ~14.17s -> frame 425)
 * - Jeda 3: 26.20s – 26.85s (tengah ~26.53s -> frame 796)
 * - Jeda 4: 32.90s – 33.70s (tengah ~33.30s -> frame 999)
 * - Jeda 5: 42.55s – 43.30s (tengah ~42.93s -> frame 1288)
 */
export const WUDU_DIALOG_TURNS: DialogTurn[] = [
  {
    id: 1,
    speaker: "zainab",
    fromFrame: 0,
    toFrame: 187,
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
    fromFrame: 187,
    toFrame: 425,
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
    fromFrame: 425,
    toFrame: 796,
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
    fromFrame: 796,
    toFrame: 999,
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
    fromFrame: 999,
    toFrame: 1288,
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
    fromFrame: 1288,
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
  summary: string;
}

export const WUDU_KITAB_REFS: Record<"nihayah" | "mughni", KitabRef> = {
  nihayah: {
    key: "nihayah",
    titleAr: "نهاية المحتاج إلى شرح المنهاج",
    volumePageAr: "ج ١ / ص ١٦٩",
    summary:
      "'Idzar dan area putih di antara 'idzar dan telinga termasuk bagian wajah.",
  },
  mughni: {
    key: "mughni",
    titleAr: "مغني المحتاج",
    volumePageAr: "ج ١ / ص ٩١",
    summary:
      "Bagi perempuan wajib dibasuh luar-dalam (zhahir & bathin) meskipun lebat.",
  },
};

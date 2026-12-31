export interface WordToken {
  word: string;
  startSec: number;
  endSec: number;
  highlight?: boolean;
}

export interface TranscriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  hideBar?: boolean;
  words: WordToken[];
}

function buildWords(
  text: string,
  startSec: number,
  endSec: number,
  highlights: string[] = []
): WordToken[] {
  const raw = text.trim().split(/\s+/);
  const hlSet = new Set(highlights.map((h) => h.toLowerCase()));
  const weights = raw.map((w) => {
    const clean = w.replace(/[.,!?;:()“”"']/g, "");
    const len = Math.max(2, clean.length);
    const punctPause = /[.!?]$/.test(w) ? 3.2 : /[,;:]$/.test(w) ? 1.8 : 0;
    return len + punctPause;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(0.2, endSec - startSec);
  let cursor = startSec;

  return raw.map((word, idx) => {
    const dur = (weights[idx] / totalWeight) * span;
    const token: WordToken = {
      word,
      startSec: Number(cursor.toFixed(2)),
      endSec: Number((cursor + dur).toFixed(2)),
    };
    const bare = word.replace(/[.,!?;:()“”"']/g, "").toLowerCase();
    if (hlSet.has(bare)) {
      token.highlight = true;
    }
    cursor += dur;
    return token;
  });
}

/**
 * Transkrip tersinkron dengan gelombang & jeda RMS dari public/audio/amar-7.wav (80,96 detik).
 * Bar subtitle bawah disembunyikan pada segmen Arab & kartu terjemahan agar tidak ganda.
 */
export const AP7_TRANSCRIPT: TranscriptSegment[] = [
  // Scene 01 — Hook (0.00 -> 8.00s)
  {
    id: "s01-a",
    startSec: 0.05,
    endSec: 2.95,
    words: buildWords(
      "Lebih dari 30 tahun setelah ramalan itu,",
      0.05,
      2.95,
      ["30", "tahun", "ramalan"]
    ),
  },
  {
    id: "s01-b",
    startSec: 3.75,
    endSec: 7.45,
    words: buildWords(
      "seorang kakek meminta seteguk susu di medan Shiffin.",
      3.75,
      7.45,
      ["seteguk", "susu", "Shiffin"]
    ),
  },

  // Scene 02 — Usia 90+ Tahun (8.00 -> 19.77s)
  {
    id: "s02-a",
    startSec: 8.45,
    endSec: 14.25,
    words: buildWords(
      "Tahun 37 Hijriah, Ammar bin Yasir telah berusia lebih dari 90 tahun.",
      8.45,
      14.25,
      ["37", "Hijriah", "Ammar", "90"]
    ),
  },
  {
    id: "s02-b",
    startSec: 14.95,
    endSec: 19.4,
    words: buildWords(
      "Tangannya gemetar memegang tombak, namun tekadnya tetap kokoh.",
      14.95,
      19.4,
      ["gemetar", "tombak", "kokoh"]
    ),
  },

  // Scene 03 — Senja & Susu (19.77 -> 29.97s)
  {
    id: "s03-a",
    startSec: 20.15,
    endSec: 24.55,
    words: buildWords(
      "Saat senja turun, ia merasa haus dan meminta minuman.",
      20.15,
      24.55,
      ["senja", "haus", "minuman"]
    ),
  },
  {
    id: "s03-b",
    startSec: 25.15,
    endSec: 29.7,
    words: buildWords(
      "Disodorkanlah susu kepadanya. Ammar tersenyum lalu berkata:",
      25.15,
      29.7,
      ["susu", "tersenyum"]
    ),
  },

  // Scene 04 — Hadis Susu Terakhir (29.97 -> 50.47s)
  {
    id: "s04-ar",
    startSec: 30.25,
    endSec: 41.05,
    hideBar: true,
    words: [],
  },
  {
    id: "s04-tr",
    startSec: 42.0,
    endSec: 50.1,
    hideBar: true,
    words: [],
  },

  // Scene 05 — Takbir & Kerinduan Berjumpa Kekasih (50.47 -> 65.27s)
  {
    id: "s05-intro",
    startSec: 50.9,
    endSec: 52.9,
    words: buildWords("Usai meneguknya, ia mengucap:", 50.9, 52.9, ["mengucap"]),
  },
  {
    id: "s05-ar",
    startSec: 53.55,
    endSec: 58.55,
    hideBar: true,
    words: [],
  },
  {
    id: "s05-tr",
    startSec: 59.3,
    endSec: 64.95,
    hideBar: true,
    words: [],
  },

  // Scene 06 — Gugur Syahid & Keluarga Yasir (65.27 -> 73.20s)
  {
    id: "s06-a",
    startSec: 65.6,
    endSec: 68.1,
    words: buildWords(
      "Ammar maju bertempur hingga gugur syahid.",
      65.6,
      68.1,
      ["Ammar", "syahid"]
    ),
  },
  {
    id: "s06-b",
    startSec: 68.7,
    endSec: 72.85,
    words: buildWords(
      "Janji Nabi tuntas, dan keluarga Yasir bertemu di surga.",
      68.7,
      72.85,
      ["tuntas", "Yasir", "surga"]
    ),
  },

  // Scene 07 — Rahimahumullah & CTA (73.20 -> 79.50s)
  {
    id: "s07-a",
    startSec: 73.6,
    endSec: 76.8,
    words: buildWords(
      "Ketik Rahimahumullah, simpan seri ini,",
      73.6,
      76.8,
      ["Rahimahumullah", "simpan"]
    ),
  },
  {
    id: "s07-b",
    startSec: 77.3,
    endSec: 80.7,
    hideBar: true,
    words: [],
  },
];

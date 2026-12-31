export interface TranscriptWord {
  word: string;
  startSec: number;
  endSec: number;
  highlight?: boolean;
}

export interface TranscriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  /** Sembunyikan subtitle bawah saat layar menampilkan kutipan Arab/kartu penuh */
  hideBar?: boolean;
  words: TranscriptWord[];
}

function buildWords(
  text: string,
  startSec: number,
  endSec: number,
  highlights: string[] = []
): TranscriptWord[] {
  const raw = text.split(/\s+/).filter(Boolean);
  if (raw.length === 0) return [];
  // Beri bobot sedikit lebih panjang pada kata panjang agar terasa natural
  const weights = raw.map((w) => Math.max(2, w.replace(/[.,!?:;'"“”ﷺ]/g, "").length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(0.2, endSec - startSec);
  const hlSet = new Set(highlights.map((h) => h.toLowerCase()));

  let cursor = startSec;
  return raw.map((word, idx) => {
    const dur = (weights[idx] / totalWeight) * span;
    const token: TranscriptWord = {
      word,
      startSec: Number(cursor.toFixed(3)),
      endSec: Number((cursor + dur).toFixed(3)),
      highlight: hlSet.has(word.toLowerCase().replace(/[.,!?:;'"“”]/g, "")),
    };
    cursor += dur;
    return token;
  });
}

/**
 * Transkrip progresif per kata yang dicocokkan langsung ke jeda RMS
 * dari public/audio/amar-6.wav (durasi 80,55 detik).
 *
 * Catatan: pada kutipan Arab (18.00–27.05 dan 56.40–58.50) subtitle bawah
 * disembunyikan agar tidak terjadi duplikasi teks di layar.
 */
export const AP6_TRANSCRIPT: TranscriptSegment[] = [
  // Scene 01: Hook (0.00 -> 7.25)
  {
    id: "s01-a",
    startSec: 0.0,
    endSec: 2.55,
    words: buildWords("Saat sahabat lain memanggul satu bata,", 0.0, 2.55, ["satu", "bata"]),
  },
  {
    id: "s01-b",
    startSec: 3.2,
    endSec: 6.5,
    words: buildWords("Ammar justru berlari membawa dua bata sekaligus.", 3.2, 6.5, [
      "Ammar",
      "dua",
      "bata",
    ]),
  },

  // Scene 02: Masjid Nabawi (7.25 -> 17.50)
  {
    id: "s02-a",
    startSec: 7.25,
    endSec: 10.55,
    words: buildWords("Di Madinah, saat pembangunan Masjid Nabawi berlangsung,", 7.25, 10.55, [
      "Madinah",
      "Masjid",
      "Nabawi",
    ]),
  },
  {
    id: "s02-b",
    startSec: 11.2,
    endSec: 13.55,
    words: buildWords("Rasulullah ﷺ mengusap debu", 11.2, 13.55, ["debu"]),
  },
  {
    id: "s02-c",
    startSec: 13.85,
    endSec: 17.0,
    words: buildWords("dari kepala Ammar, lalu bersabda:", 13.85, 17.0, ["Ammar"]),
  },

  // Scene 03: Nubuat Agung — bagian Arab disembunyikan dari bar bawah
  {
    id: "s03-ar",
    startSec: 17.8,
    endSec: 27.3,
    hideBar: true,
    words: [],
  },
  // Terjemahan Nubuat (27.75 -> 39.70)
  {
    id: "s03-t1",
    startSec: 27.75,
    endSec: 30.8,
    words: buildWords("Artinya: Bagi orang lain satu pahala,", 27.75, 30.8, ["satu", "pahala"]),
  },
  {
    id: "s03-t2",
    startSec: 31.2,
    endSec: 32.75,
    words: buildWords("bagimu dua pahala.", 31.2, 32.75, ["dua", "pahala"]),
  },
  {
    id: "s03-t3",
    startSec: 33.35,
    endSec: 35.45,
    words: buildWords("Bekal terakhirmu seteguk susu,", 33.35, 35.45, ["seteguk", "susu"]),
  },
  {
    id: "s03-t4",
    startSec: 36.0,
    endSec: 39.7,
    words: buildWords("dan engkau akan dibunuh golongan yang melampaui batas.", 36.0, 39.7, [
      "melampaui",
      "batas",
    ]),
  },

  // Scene 04: Perang Badar (40.40 -> 50.40)
  {
    id: "s04-a",
    startSec: 40.4,
    endSec: 43.65,
    words: buildWords("Tahun kedua Hijriah, Perang Badar berkecamuk.", 40.4, 43.65, [
      "Perang",
      "Badar",
    ]),
  },
  {
    id: "s04-b",
    startSec: 44.4,
    endSec: 46.0,
    words: buildWords("Di tengah kemenangan umat Islam,", 44.4, 46.0, ["kemenangan"]),
  },
  {
    id: "s04-c",
    startSec: 46.45,
    endSec: 50.4,
    words: buildWords("Abu Jahal, penyiksa keluarga Yasir, akhirnya tumbang.", 46.45, 50.4, [
      "Abu",
      "Jahal",
      "tumbang",
    ]),
  },

  // Scene 05: Kabar kepada Ammar (51.00 -> 62.70)
  {
    id: "s05-a",
    startSec: 51.0,
    endSec: 55.55,
    words: buildWords("Nabi ﷺ lalu menyampaikan kabar kepada Ammar:", 51.0, 55.55, [
      "kabar",
      "Ammar",
    ]),
  },
  {
    id: "s05-ar",
    startSec: 56.1,
    endSec: 58.85,
    hideBar: true,
    words: [],
  },
  {
    id: "s05-t1",
    startSec: 59.35,
    endSec: 62.7,
    hideBar: true,
    words: [],
  },

  // Scene 06: Bilal & Anshar (63.80 -> 70.50)
  {
    id: "s06-a",
    startSec: 63.8,
    endSec: 65.7,
    words: buildWords("Bersama Bilal dan kaum Anshar,", 63.8, 65.7, ["Bilal", "Anshar"]),
  },
  {
    id: "s06-b",
    startSec: 66.2,
    endSec: 70.5,
    words: buildWords("Ammar juga menuntaskan dendam lama terhadap Umayyah bin Khalaf.", 66.2, 70.5, [
      "Ammar",
      "Umayyah",
      "Khalaf",
    ]),
  },

  // Scene 07: Puluhan Tahun Berlalu (71.35 -> 76.60)
  {
    id: "s07-a",
    startSec: 71.35,
    endSec: 72.6,
    words: buildWords("Puluhan tahun berlalu.", 71.35, 72.6, ["Puluhan", "tahun"]),
  },
  {
    id: "s07-b",
    startSec: 73.4,
    endSec: 75.95,
    hideBar: true,
    words: [],
  },
];

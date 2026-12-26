import hijrahDataJson from "./hijrah-timestamps.json";
import { SubtitlePosition, WordTimestamp } from "../components/EditorialHeroSubtitle";
import { HijrahMapStage } from "../components/HijrahRouteMap";
import { SourceFootnoteItem } from "../components/SourceFootnote";

export interface HijrahAyah {
  id: string;
  surah: string;
  ayah: string;
  ref: string;
  arabic: string;
  translation: string;
  start: number;
  end: number;
}

export interface HijrahData {
  title: string;
  audioFile: string;
  ambientAudioFile?: string;
  durationSeconds: number;
  paddingEndSeconds: number;
  fps: number;
  totalFrames: number;
  ayahs: HijrahAyah[];
  words: WordTimestamp[];
}

export interface HijrahTimelineSlide {
  id: string;
  anchorLabel: string;
  type: "image" | "map";
  src?: string;
  mapStage?: HijrahMapStage;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
  motion: "zoom-in" | "zoom-out" | "pan-left" | "pan-right";
  subtitlePosition: SubtitlePosition;
}

export const HIJRAH_DATA = hijrahDataJson as HijrahData;
export const HIJRAH_FPS = HIJRAH_DATA.fps || 30;

// Layar penutup Rujukan Utama: jeda ~0.5s setelah narasi berakhir + tampil ~4.0s
export const END_CARD_PAUSE_SEC = 0.5;
export const END_CARD_DURATION_SEC = 4.0;
export const REFERENCES_START_SEC =
  Math.round((HIJRAH_DATA.durationSeconds + END_CARD_PAUSE_SEC) * 100) / 100;
export const END_VIDEO_SEC =
  Math.round((REFERENCES_START_SEC + END_CARD_DURATION_SEC) * 100) / 100;
export const HIJRAH_TOTAL_FRAMES = Math.ceil(END_VIDEO_SEC * HIJRAH_FPS);

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^\w'\-]/g, "");

/**
 * Cari timestamp start/end langsung dari word-level array hijrah-timestamps.json
 * berdasarkan frasa jangkar (tanpa angka detik/frame hardcode).
 */
export function findPhraseTime(phrase: string): { start: number; end: number } {
  const target = phrase
    .split(/\s+/)
    .map(norm)
    .filter(Boolean);
  const words = HIJRAH_DATA.words;
  const keys = words.map((w) => norm(w.word));

  for (let i = 0; i <= keys.length - target.length; i++) {
    let ok = true;
    for (let k = 0; k < target.length; k++) {
      if (keys[i + k] !== target[k]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return {
        start: words[i].start,
        end: words[i + target.length - 1].end,
      };
    }
  }
  throw new Error(`Anchor phrase not found in hijrah-timestamps.json: "${phrase}"`);
}

export function getAyahById(id: string): HijrahAyah {
  const found = HIJRAH_DATA.ayahs.find((a) => a.id === id);
  if (!found) {
    throw new Error(`Ayah not found in hijrah-timestamps.json: "${id}"`);
  }
  return found;
}

export function toFrame(sec: number): number {
  return Math.round(sec * HIJRAH_FPS);
}

// Anchor exact boundaries from ground-truth alignment JSON
const T_AYAT1 = getAyahById("AYAT_1");
const T_AYAT2 = getAyahById("AYAT_2");
const T_AYAT3 = getAyahById("AYAT_3");
const T_AYAT4 = getAyahById("AYAT_4");

const T_KAMIS = findPhraseTime("Kamis pagi").start;
const T_DARUN = findPhraseTime("di Darun Nadwah").start;
const T_JIBRIL = findPhraseTime("Pagi itu, Jibril").start;
const T_SIANGNYA = findPhraseTime("Siangnya, Nabi").start;
const T_MALAM = findPhraseTime("Di malam harinya").start;
const T_ALI_REQ = findPhraseTime("Nabi pun meminta Ali").start;
const T_DEBU = findPhraseTime("lalu melangkah keluar").start;
const T_USAI_AB = findPhraseTime("Usai bertemu Abu Bakar").start;
const T_GUA_TSUR_END = findPhraseTime("Gua Tsur").end;
const T_JUMAT_PAGI = findPhraseTime("Baru pada Jumat pagi").start;
const T_TIGA_MALAM = findPhraseTime("Selama tiga malam").start;
const T_ABDULLAH_RUTIN = findPhraseTime("Abdullah bin Abi Bakar rutin").start;
const T_PELACAK = findPhraseTime("Saat para pelacak").start;
const T_MALAM_SENIN = findPhraseTime("Malam Senin").start;
const T_BERTOLAK = findPhraseTime("bertolak menyisir").start;
const T_SURAQAH = findPhraseTime("Sekitar hari ketiga").start;
const T_UMMU = findPhraseTime("Berikutnya, di kemah").start;
const T_BURAIDAH = findPhraseTime("Di sisa perjalanan").start;
const T_SEPEKAN = findPhraseTime("Sepekan kemudian").start;
const T_EMPAT_HARI = findPhraseTime("Selama empat hari").start;
const T_ALI_MENYUSUL = findPhraseTime("sementara Ali menyusul").start;
const T_JUMAT_12 = findPhraseTime("Pada hari Jumat").start;
const T_SALAT_JUMAT = findPhraseTime("Usai salat Jumat pertama").start;
const T_UNTA_BERHENTI = findPhraseTime("Unta beliau berhenti").start;
const T_HIJRAH_PENUTUP = findPhraseTime("Hijrah mengajarkan").start;

/**
 * Window exact agar garis biru leg1 berhenti tepat di titik Bukit Tsur
 * saat kata "Gua Tsur" selesai diucapkan, lalu terkunci selama "di selatan sebelum fajar."
 */
export const MAP_STAGE1_TSUR_LOCK = {
  start: T_USAI_AB,
  stopAt: T_GUA_TSUR_END,
};

function makeSlide(
  id: string,
  anchorLabel: string,
  type: "image" | "map",
  start: number,
  end: number,
  motion: HijrahTimelineSlide["motion"],
  subtitlePosition: SubtitlePosition,
  extra: { src?: string; mapStage?: HijrahMapStage }
): HijrahTimelineSlide {
  const s = Math.round(start * 100) / 100;
  const e = Math.round(end * 100) / 100;
  return {
    id,
    anchorLabel,
    type,
    start: s,
    end: e,
    startFrame: toFrame(s),
    endFrame: toFrame(e),
    motion,
    subtitlePosition,
    ...extra,
  };
}

export const HIJRAH_SLIDES: HijrahTimelineSlide[] = [
  // Beat 1 — Makkah & Darun Nadwah
  makeSlide(
    "b1-makkah",
    "Kamis pagi → di Darun Nadwah",
    "image",
    T_KAMIS,
    T_DARUN,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/01-makkah-kuno.png" }
  ),
  makeSlide(
    "b1-darun-nadwah",
    "di Darun Nadwah → akhir [AYAT_1]",
    "image",
    T_DARUN,
    T_JIBRIL,
    "pan-right",
    "lower-left",
    { src: "images/hijrah/02-darun-nadwah.png" }
  ),

  // Beat 2 — Wahyu, Persiapan & Malam Pengepungan
  makeSlide(
    "b2-wahyu",
    "Pagi itu, Jibril → Siangnya, Nabi",
    "image",
    T_JIBRIL,
    T_SIANGNYA,
    "zoom-in",
    "center",
    { src: "images/hijrah/03-malam-cahaya-wahyu.png" }
  ),
  makeSlide(
    "b2-persiapan",
    "Siangnya, Nabi → Di malam harinya",
    "image",
    T_SIANGNYA,
    T_MALAM,
    "pan-left",
    "top-left",
    { src: "images/hijrah/03b-abu-bakar-persiapan.png" }
  ),
  makeSlide(
    "b2-pengepungan",
    "Di malam harinya → Nabi pun meminta Ali",
    "image",
    T_MALAM,
    T_ALI_REQ,
    "zoom-out",
    "top-left",
    { src: "images/hijrah/04-rumah-malam-pengepungan.png" }
  ),
  makeSlide(
    "b2-ali-burd",
    "Nabi pun meminta Ali → lalu melangkah keluar",
    "image",
    T_ALI_REQ,
    T_DEBU,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/05-ranjang-burd-ali.png" }
  ),
  makeSlide(
    "b2-debu-ayat2",
    "lalu melangkah keluar → akhir [AYAT_2]",
    "image",
    T_DEBU,
    T_USAI_AB,
    "pan-left",
    "lower-left",
    { src: "images/hijrah/06-debu-malam-makkah.png" }
  ),

  // Beat 3 — Menuju & Tiga Malam di Gua Tsur
  makeSlide(
    "b3-map1",
    "Usai bertemu Abu Bakar → Baru pada Jumat pagi",
    "map",
    T_USAI_AB,
    T_JUMAT_PAGI,
    "zoom-in",
    "top-left",
    { mapStage: 1 }
  ),
  makeSlide(
    "b3-gunung",
    "Baru pada Jumat pagi → Selama tiga malam",
    "image",
    T_JUMAT_PAGI,
    T_TIGA_MALAM,
    "pan-right",
    "mid-left",
    { src: "images/hijrah/07-gunung-padang-pasir.png" }
  ),
  makeSlide(
    "b3-gua-tsur",
    "Selama tiga malam → Abdullah bin Abi Bakar rutin",
    "image",
    T_TIGA_MALAM,
    T_ABDULLAH_RUTIN,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/08-gua-tsur.png" }
  ),
  makeSlide(
    "b3-abdullah-amir",
    "Abdullah bin Abi Bakar rutin → Saat para pelacak",
    "image",
    T_ABDULLAH_RUTIN,
    T_PELACAK,
    "pan-left",
    "top-left",
    { src: "images/hijrah/09-abdullah-amir-gua.png" }
  ),
  makeSlide(
    "b3-pelacak-ayat3",
    "Saat para pelacak → Malam Senin (termasuk [AYAT_3])",
    "image",
    T_PELACAK,
    T_MALAM_SENIN,
    "zoom-out",
    "top-left",
    { src: "images/hijrah/10-pelacak-mulut-gua.png" }
  ),

  // Beat 4 — Persiapan Pesisir
  makeSlide(
    "b4-asma-bekal",
    "Malam Senin → bertolak menyisir",
    "image",
    T_MALAM_SENIN,
    T_BERTOLAK,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/11-asma-bekal-unta.png" }
  ),
  makeSlide(
    "b4-map2",
    "bertolak menyisir → Sekitar hari ketiga",
    "map",
    T_BERTOLAK,
    T_SURAQAH,
    "zoom-in",
    "top-left",
    { mapStage: 2 }
  ),

  // Beat 5 — Suraqah, Ummu Ma'bad & Abu Buraidah (SELURUHNYA TANPA PETA)
  makeSlide(
    "b5-suraqah",
    "Sekitar hari ketiga → Berikutnya, di kemah",
    "image",
    T_SURAQAH,
    T_UMMU,
    "zoom-in",
    "top-center",
    { src: "images/hijrah/13-kuda-suraqah.png" }
  ),
  makeSlide(
    "b5-ummu-mabad",
    "Berikutnya, di kemah → Di sisa perjalanan",
    "image",
    T_UMMU,
    T_BURAIDAH,
    "pan-left",
    "top-left",
    { src: "images/hijrah/14-kemah-ummu-mabad.png" }
  ),
  makeSlide(
    "b5-abu-buraidah",
    "Di sisa perjalanan → Sepekan kemudian",
    "image",
    T_BURAIDAH,
    T_SEPEKAN,
    "zoom-out",
    "top-center",
    { src: "images/hijrah/15-abu-buraidah-panji.png" }
  ),

  // Beat 6 — Tiba di Quba & Ali Menyusul
  makeSlide(
    "b6-map3",
    "Sepekan kemudian → Selama empat hari",
    "map",
    T_SEPEKAN,
    T_EMPAT_HARI,
    "zoom-in",
    "lower-left",
    { mapStage: 3 }
  ),
  makeSlide(
    "b6-masjid-quba",
    "Selama empat hari → sementara Ali menyusul",
    "image",
    T_EMPAT_HARI,
    T_ALI_MENYUSUL,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/16-masjid-quba-madinah.png" }
  ),
  makeSlide(
    "b6-ali-kembali",
    "sementara Ali menyusul → Pada hari Jumat",
    "image",
    T_ALI_MENYUSUL,
    T_JUMAT_12,
    "pan-right",
    "top-left",
    { src: "images/hijrah/17-ali-kembali-makkah.png" }
  ),

  // Beat 7 — Masuk Madinah & Rumah Abu Ayyub
  makeSlide(
    "b7-map4",
    "Pada hari Jumat → Usai salat Jumat pertama",
    "map",
    T_JUMAT_12,
    T_SALAT_JUMAT,
    "zoom-in",
    "mid-left",
    { mapStage: 4 }
  ),
  makeSlide(
    "b7-sambutan-anshar",
    "Usai salat Jumat pertama → Unta beliau berhenti",
    "image",
    T_SALAT_JUMAT,
    T_UNTA_BERHENTI,
    "zoom-in",
    "top-left",
    { src: "images/hijrah/18-sambutan-anshar-madinah.png" }
  ),
  makeSlide(
    "b7-abu-ayyub-ayat4",
    "Unta beliau berhenti → akhir [AYAT_4]",
    "image",
    T_UNTA_BERHENTI,
    T_HIJRAH_PENUTUP,
    "zoom-out",
    "top-left",
    { src: "images/hijrah/19-rumah-abu-ayyub.png" }
  ),

  // Beat 8 — Penutup & Hikmah Hijrah
  makeSlide(
    "b8-penutup",
    "Hijrah mengajarkan → akhir video",
    "image",
    T_HIJRAH_PENUTUP,
    END_VIDEO_SEC,
    "zoom-out",
    "center",
    { src: "images/hijrah/20-penutup-sunrise-oasis.png" }
  ),
];

export const HIJRAH_AYAHS: HijrahAyah[] = [T_AYAT1, T_AYAT2, T_AYAT3, T_AYAT4];

const FOOTNOTE_DURATION_SEC = 3.8;

function makeFootnote(
  id: string,
  anchorPhrase: string,
  maxEndSec: number,
  parts: Array<{ text: string; italic?: boolean }>
): SourceFootnoteItem {
  const { start } = findPhraseTime(anchorPhrase);
  const s = Math.round(start * 100) / 100;
  const e = Math.round(Math.min(s + FOOTNOTE_DURATION_SEC, maxEndSec) * 100) / 100;
  return { id, anchorPhrase, start: s, end: e, parts };
}

/**
 * 9 micro-teks rujukan kitab per adegan tanggal/kisah, seluruhnya ditautkan
 * langsung ke hijrah-timestamps.json via findPhraseTime(...) tanpa hardcode.
 */
export const HIJRAH_FOOTNOTES: SourceFootnoteItem[] = [
  makeFootnote("fn-1", "Kamis pagi, 26 Safar", T_AYAT1.start, [
    { text: "Sumber: Al-Mubarakfuri, " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: ", hlm. 114; al-Manshurfuri, " },
    { text: "Rahmatan lil 'Alamin", italic: true },
  ]),
  makeFootnote("fn-2", "malam Jumat, 27 Safar", T_ALI_REQ, [
    { text: "Sumber: " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: ", hlm. 117–118; " },
    { text: "Rahmatan lil 'Alamin", italic: true },
    { text: ", hlm. 601" },
  ]),
  makeFootnote("fn-3", "Selama tiga malam", T_PELACAK, [
    { text: "Sumber: Ibnu Hajar, " },
    { text: "Fath al-Bari", italic: true },
    { text: " (via al-Kurdi, " },
    { text: "at-Tarikh al-Qawim", italic: true },
    { text: ", hlm. 402)" },
  ]),
  makeFootnote("fn-4", "Malam Senin, 1 Rabiul Awal", T_BERTOLAK, [
    { text: "Sumber: " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: ", hlm. 120; " },
    { text: "Rahmatan lil 'Alamin", italic: true },
    { text: ", hlm. 80" },
  ]),
  makeFootnote("fn-5", "Sekitar hari ketiga", T_UMMU, [
    { text: "Sumber: " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: "; Ibnu Hajar al-Haitami, " },
    { text: "al-Minah al-Makkiyyah", italic: true },
    { text: ", hlm. 206" },
  ]),
  makeFootnote("fn-6", "kemah Ummu Ma'bad", T_BURAIDAH, [
    { text: "Sumber: " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: "; al-'Azimi, " },
    { text: "al-Lu'lu' al-Maknun", italic: true },
    { text: ", jil. 2, hlm. 72–73" },
  ]),
  makeFootnote("fn-7", "Abu Buraidah masuk Islam", T_SEPEKAN, [
    { text: "Sumber: " },
    { text: "Rahmatan lil 'Alamin", italic: true },
    { text: ", hlm. 84; al-Anshari, " },
    { text: "Thariq al-Hijrah", italic: true },
    { text: ", hlm. 53–54" },
  ]),
  makeFootnote("fn-8", "Senin 8 Rabiul Awal", T_EMPAT_HARI, [
    { text: "Sumber: " },
    { text: "Rahmatan lil 'Alamin", italic: true },
    { text: ", hlm. 84 (menukil " },
    { text: "Surur al-Mahzun", italic: true },
    { text: "); " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: ", hlm. 123" },
  ]),
  makeFootnote("fn-9", "Jumat, 12 Rabiul Awal", T_SALAT_JUMAT, [
    { text: "Sumber: " },
    { text: "Rahmatan lil 'Alamin", italic: true },
    { text: ", hlm. 85 & 601; " },
    { text: "Ar-Rahiq al-Makhtum", italic: true },
    { text: ", hlm. 124 (riwayat Ibnu al-Kalbi)" },
  ]),
];


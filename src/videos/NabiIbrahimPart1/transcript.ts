import rawWords from "./subtitles.json";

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

interface RawWhisperWord {
  word: string;
  start: number;
  end: number;
}

const SPELLING_FIXES: Record<string, string> = {
  "kekobaran": "ke kobaran",
  "ungun": "unggun",
  "kelautan": "ke lautan",
  "Al-Quran,": "Al-Qur'an,",
  "Al-Quran": "Al-Qur'an",
  "Al-Anbiyah": "Al-Anbiya'",
  "Al-Anbiyah,": "Al-Anbiya',",
  "Kulna": "Qulnā",
  "yana": "yā nāru",
  "rukuni": "kūnī",
  "bardaw": "bardan",
  "salaman": "salāman",
  "ala": "'alā",
  "Ibrahim.": "Ibrāhīm.",
  "Sheikh": "Syaikh",
  "Hussein": "Husain",
  "Husan": "Husain",
  "Akhidah": "Akidah",
  "Al-Jisr": "al-Jisr",
  "al-Jisr": "al-Jisr",
  "al-Husun": "Al-Hushun",
  "Al-Husun": "Al-Hushun",
  "al-Hamidiyah.": "Al-Hamidiyah.",
  "Al-Hamidiyah.": "Al-Hamidiyah.",
  "Antuan": "Antoine",
  "trate,": "Traité",
  "elemonter,": "Élémentaire",
  "desini.": "de Chimie.",
  "mujizat": "mukjizat",
  "science.": "sains.",
  "science": "sains",
  "simple": "simpel",
  "phosphor": "fosfor",
  "memakar.": "membakar.",
  "ekstrim": "ekstrem",
  "membekuh?": "membeku?",
  "al-Muhossis.": "al-Mukhasshis.",
  "al-Muhossis": "al-Mukhasshis",
  "Huta": "Ta'ala.",
  "nabi": "Nabi",
};

const HIGHLIGHT_WORDS = new Set([
  "api",
  "Nabi",
  "Ibrahim",
  "dingin",
  "penyelamat",
  "Husain",
  "al-Jisr",
  "Al-Hushun",
  "Al-Hamidiyah.",
  "oksidasi",
  "oksigen.",
  "oksigen",
  "panas",
  "partikel-partikel",
  "partikel",
  "materialis",
  "mukjizat",
  "kunang-kunang.",
  "kunang-kunang",
  "fosfor",
  "membeku?",
  "al-Mukhasshis.",
  "Allah",
  "Part",
  "2.",
]);

function normalizeTokenText(raw: string): string {
  // Collapse accidental spaces around hyphens, e.g. "Al -Quran" -> "Al-Quran"
  let cleaned = raw.trim().replace(/\s*-\s*/g, "-");
  // Strip stray leading hyphen (e.g. "-partikel" -> "partikel")
  cleaned = cleaned.replace(/^-+/, "");
  if (!cleaned) return "";
  return SPELLING_FIXES[cleaned] !== undefined ? SPELLING_FIXES[cleaned] : cleaned;
}

/**
 * Gabungkan token Whisper yang terpotong tanda hubung (mis. "Al" + "-Quran,", "al" + "-Jisr",
 * "partikel" + "-partikel") menjadi satu kata utuh sebelum normalisasi ejaan.
 */
function mergeSplitHyphens(raw: RawWhisperWord[]): RawWhisperWord[] {
  const merged: RawWhisperWord[] = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    const trimmed = w.word.trim();
    if (!trimmed) continue;

    // Skip duplicate "Allah." right after "Huta" -> handled as "Ta'ala."
    if (trimmed === "Allah." && i > 0 && raw[i - 1].word.trim() === "Huta") {
      continue;
    }

    if (trimmed.startsWith("-") && merged.length > 0) {
      const prev = merged[merged.length - 1];
      prev.word = `${prev.word}${trimmed}`;
      prev.end = w.end;
      continue;
    }

    // Handle standalone "-" glued between words
    if (trimmed === "-" && i + 1 < raw.length && merged.length > 0) {
      const prev = merged[merged.length - 1];
      const next = raw[i + 1];
      prev.word = `${prev.word}-${next.word.trim()}`;
      prev.end = next.end;
      i++;
      continue;
    }

    merged.push({
      word: trimmed,
      start: w.start,
      end: w.end,
    });
  }
  return merged;
}

function buildSegments(): TranscriptSegment[] {
  const merged = mergeSplitHyphens(rawWords as RawWhisperWord[]);
  const segments: TranscriptSegment[] = [];
  let current: WordToken[] = [];
  let segIdx = 1;

  for (let i = 0; i < merged.length; i++) {
    const w = merged[i];
    const prev = i > 0 ? merged[i - 1] : null;
    const gap = prev ? w.start - prev.end : 0;

    const text = normalizeTokenText(w.word);
    if (!text) continue;

    // Break segment on natural pause (>= 0.38s) or max 7 words or sentence end
    const prevEndedSentence = prev && /[.?!]$/.test(prev.word);
    if (
      current.length > 0 &&
      (gap >= 0.38 || current.length >= 7 || (prevEndedSentence && current.length >= 3))
    ) {
      const startSec = current[0].startSec;
      const endSec = current[current.length - 1].endSec;
      segments.push({
        id: `seg-${segIdx++}`,
        startSec,
        endSec,
        hideBar: startSec >= 23.7 && endSec <= 30.2,
        words: current,
      });
      current = [];
    }

    const parts = text.split(" ").filter(Boolean);
    if (parts.length > 1) {
      const dur = Math.max(0.08, w.end - w.start);
      parts.forEach((p, idx) => {
        const s = w.start + (dur * idx) / parts.length;
        const e = w.start + (dur * (idx + 1)) / parts.length;
        current.push({
          word: p,
          startSec: s,
          endSec: e,
          highlight: HIGHLIGHT_WORDS.has(p),
        });
      });
    } else {
      current.push({
        word: text,
        startSec: w.start,
        endSec: w.end,
        highlight: HIGHLIGHT_WORDS.has(text),
      });
    }
  }

  if (current.length > 0) {
    const startSec = current[0].startSec;
    const endSec = current[current.length - 1].endSec;
    segments.push({
      id: `seg-${segIdx++}`,
      startSec,
      endSec,
      hideBar: startSec >= 23.7 && endSec <= 30.2,
      words: current,
    });
  }

  return segments;
}

export const NIB1_TRANSCRIPT: TranscriptSegment[] = buildSegments();

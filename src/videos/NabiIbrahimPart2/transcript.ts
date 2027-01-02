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
  "Shaykh": "Syaikh",
  "Hussein": "Husain",
  "al-Jisr": "al-Jisr",
  "Al-Jisr": "al-Jisr",
  "al-Husun": "Al-Hushun",
  "al-Hamidiyah": "Al-Hamidiyah",
  "science": "sains",
  "Science": "Sains",
  "exotermik,": "eksotermik,",
  "membekuh,": "membeku,",
  "kerata-rata": "rata-rata",
  "disinilah": "di sinilah",
  "meruntukan": "meruntuhkan",
  "al-Muhalsis": "al-Mukhasshis",
  "Akhidah": "Akidah",
  "Ahlul": "Ahlussunnah",
  "Sunnah": "",
  "dikitab": "di kitab",
  "Taha": "Tahafutul",
  "Futul": "Falasifah,",
  "Valasifah,": "",
  "Tufatul": "Tuhfatul",
  "Murid,": "Murid,",
  "La": "lā",
  "Tuhrikubitobahihah.": "tuhriqu bi-ṭab'ihā.",
  "kemawanya": "kemauannya",
  "Aindaah": "'indahā",
  "Labihah.": "lā bihā.",
  "pengacualian,": "pengecualian,",
  "pengacualian": "pengecualian",
  "khart": "khariqul",
  "kulada.": "'adah.",
  "sunnah": "sunnatullah.",
  "Tullah.": "",
  "bawahkuasa": "bawah kuasa",
  "pecipta": "pencipta",
  "nabi": "Nabi",
};

const HIGHLIGHT_WORDS = new Set([
  "Syaikh",
  "Husain",
  "al-Jisr",
  "Al-Hushun",
  "Al-Hamidiyah",
  "bioluminesensi,",
  "dingin",
  "eksotermik,",
  "termodinamika",
  "termodinamika,",
  "kinetik",
  "al-Mukhasshis",
  "Al-Ghazali",
  "Tahafutul",
  "Falasifah,",
  "Al-Bajuri",
  "Tuhfatul",
  "Murid,",
  "Ahlussunnah",
  "sunnatullah.",
  "khariqul",
  "'adah.",
  "Ibrahim",
  "Allah",
  "penentu",
]);

function normalizeTokenText(raw: string): string {
  let cleaned = raw.trim().replace(/\s*-\s*/g, "-");
  cleaned = cleaned.replace(/^-+/, "");
  if (!cleaned) return "";
  return SPELLING_FIXES[cleaned] !== undefined ? SPELLING_FIXES[cleaned] : cleaned;
}

function mergeSplitHyphens(raw: RawWhisperWord[]): RawWhisperWord[] {
  const merged: RawWhisperWord[] = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    const trimmed = w.word.trim();
    if (!trimmed) continue;

    // Skip trailing paired words already folded into previous word
    const prevRaw = i > 0 ? raw[i - 1].word.trim() : "";
    if (trimmed === "Sunnah" && prevRaw === "Ahlul") {
      merged[merged.length - 1].end = w.end;
      continue;
    }
    if (trimmed === "Valasifah," && prevRaw === "Futul") {
      merged[merged.length - 1].end = w.end;
      continue;
    }
    if (trimmed === "Tullah." && prevRaw === "sunnah") {
      merged[merged.length - 1].end = w.end;
      continue;
    }

    if (trimmed.startsWith("-") && merged.length > 0) {
      const prev = merged[merged.length - 1];
      prev.word = `${prev.word}${trimmed}`;
      prev.end = w.end;
      continue;
    }
    if (trimmed === "-" && i + 1 < raw.length && merged.length > 0) {
      const prev = merged[merged.length - 1];
      const next = raw[i + 1];
      prev.word = `${prev.word}-${next.word.trim()}`;
      prev.end = next.end;
      i++;
      continue;
    }

    merged.push({ word: trimmed, start: w.start, end: w.end });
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
    segments.push({
      id: `seg-${segIdx++}`,
      startSec: current[0].startSec,
      endSec: current[current.length - 1].endSec,
      words: current,
    });
  }

  return segments;
}

export const NIB2_TRANSCRIPT: TranscriptSegment[] = buildSegments();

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
  "Al-Anbiyah": "Al-Anbiya'",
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
  "al-Husun": "Al-Hushun",
  "al-Hamidiyah.": "Al-Hamidiyah.",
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
  "Huta": "Ta'ala.",
  "Allah.": "",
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
  "fosfor",
  "membeku?",
  "al-Mukhasshis.",
  "Allah",
  "Part",
  "2.",
]);

function buildSegments(): TranscriptSegment[] {
  const words = rawWords as RawWhisperWord[];
  const segments: TranscriptSegment[] = [];
  let current: WordToken[] = [];
  let segIdx = 1;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = i > 0 ? words[i - 1] : null;
    const gap = prev ? w.start - prev.end : 0;

    // Fix Allah Huta Allah -> Allah Ta'ala
    let text = SPELLING_FIXES[w.word] !== undefined ? SPELLING_FIXES[w.word] : w.word;
    if (w.word === "Allah." && prev?.word === "Huta") {
      continue;
    }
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

    const parts = text.split(" ");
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

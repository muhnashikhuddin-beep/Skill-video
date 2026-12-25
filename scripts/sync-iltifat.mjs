import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const FPS = 30;
const AUDIO_EXTS = new Set([
  ".wav",
  ".mp3",
  ".m4a",
  ".ogg",
  ".flac",
  ".aac",
  ".opus",
  ".webm",
]);
const IGNORE_KEYWORDS = ["gerhana", "wudu", "idzar"];
const APPROX_RATIOS = [0.095, 0.24, 0.44, 0.52, 0.575, 0.628, 0.68, 0.735, 0.79];

const CUE_PHRASES = [
  "Secara bahasa, iltifat diambil dari gerakan",
  "Tidak semua perubahan kata ganti itu iltifat",
  "Pertama, dari takallum ke khithab",
  "Kedua, dari takallum ke ghaibah",
  "Ketiga, dari khithab ke takallum",
  "Keempat, dari khithab ke ghaibah",
  "Kelima, dari ghaibah ke takallum",
  "Keenam, dari ghaibah ke khithab",
  "Lalu, apa rahasia di balik gaya bahasa ini",
];

const SCENE_LABELS = [
  "Adegan 1 — Pembuka / Hook",
  "Adegan 2 — Pengertian & Posisi Bab",
  "Adegan 3 — Tiga Syarat Sah",
  "Adegan 4 — Pola 1 (Ya Sin: 22)",
  "Adegan 5 — Pola 2 (Al-Kautsar: 1–2)",
  "Adegan 6 — Pola 3 (Syair 'Alqamah)",
  "Adegan 7 — Pola 4 (Yunus: 22)",
  "Adegan 8 — Pola 5 (Fathir: 9)",
  "Adegan 9 — Pola 6 (Al-Fatihah: 4–5)",
  "Adegan 10 — Faidah & Penutup",
];

const OUT_AUDIO_REL = "audio/iltifat_full.mp3";
const OUT_AUDIO_ABS = path.join(ROOT_DIR, "public", OUT_AUDIO_REL);
const OUT_TIMING_ABS = path.join(ROOT_DIR, "src", "config", "iltifatTiming.json");

function findSourceAudio() {
  const entries = fs.readdirSync(ROOT_DIR, { withFileTypes: true });
  const candidates = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!AUDIO_EXTS.has(ext)) continue;
    const fullPath = path.join(ROOT_DIR, entry.name);
    const stat = fs.statSync(fullPath);
    if (stat.size <= 0) continue;
    candidates.push({
      name: entry.name,
      lower: entry.name.toLowerCase(),
      ext,
      fullPath,
      size: stat.size,
    });
  }

  if (candidates.length === 0) return null;

  const iltifatMatches = candidates
    .filter((c) => c.lower.includes("iltifat"))
    .sort((a, b) => b.size - a.size);
  if (iltifatMatches.length > 0) {
    return iltifatMatches[0];
  }

  const filtered = candidates
    .filter((c) => !IGNORE_KEYWORDS.some((kw) => c.lower.includes(kw)))
    .sort((a, b) => b.size - a.size);

  if (filtered.length > 0) {
    return filtered[0];
  }

  return null;
}

function hasCommand(cmd) {
  const res = spawnSync("which", [cmd], { encoding: "utf8" });
  return res.status === 0;
}

function ensureConvertedAudio(source) {
  fs.mkdirSync(path.dirname(OUT_AUDIO_ABS), { recursive: true });
  if (source.ext === ".mp3") {
    fs.copyFileSync(source.fullPath, OUT_AUDIO_ABS);
    return;
  }

  const args = [
    "-y",
    "-i",
    source.fullPath,
    "-vn",
    "-ac",
    "1",
    "-ar",
    "44100",
    "-codec:a",
    "libmp3lame",
    "-q:a",
    "3",
    OUT_AUDIO_ABS,
  ];
  const res = spawnSync("ffmpeg", args, { stdio: "pipe", encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`ffmpeg conversion failed:\n${res.stderr}`);
  }
}

function getDurationSeconds(audioPath) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      audioPath,
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe failed:\n${res.stderr}`);
  }
  const value = parseFloat(res.stdout.trim());
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid duration from ffprobe: ${res.stdout}`);
  }
  return value;
}

function detectSilences(audioPath, noiseDb, minSilenceSec) {
  const res = spawnSync(
    "ffmpeg",
    [
      "-i",
      audioPath,
      "-af",
      `silencedetect=noise=${noiseDb}dB:d=${minSilenceSec}`,
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
  );
  const output = `${res.stdout || ""}\n${res.stderr || ""}`;
  const silences = [];
  let currentStart = null;

  for (const line of output.split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
    if (startMatch) {
      currentStart = parseFloat(startMatch[1]);
      continue;
    }
    const endMatch = line.match(
      /silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/
    );
    if (endMatch) {
      const end = parseFloat(endMatch[1]);
      const dur = parseFloat(endMatch[2]);
      const start = currentStart !== null ? currentStart : Math.max(0, end - dur);
      silences.push({ start, end, duration: dur, mid: (start + end) / 2 });
      currentStart = null;
    }
  }
  return silences;
}

function tryWhisperAlignment(audioPath, duration) {
  if (!hasCommand("python3")) return null;

  const probe = spawnSync(
    "python3",
    [
      "-c",
      "import importlib.util, sys; sys.exit(0 if (importlib.util.find_spec('faster_whisper') or importlib.util.find_spec('whisper')) else 1)",
    ],
    { encoding: "utf8" }
  );
  if (probe.status !== 0) return null;

  console.log("Local Whisper detected. Attempting Indonesian timestamp alignment...");
  const pyScript = `
import importlib.util, json, re, sys

audio_path = sys.argv[1]
cues = json.loads(sys.argv[2])

segments = []
engine = None

if importlib.util.find_spec("faster_whisper"):
    from faster_whisper import WhisperModel
    engine = "faster-whisper"
    model = WhisperModel("small", device="cpu", compute_type="int8")
    raw_segs, _ = model.transcribe(audio_path, language="id", word_timestamps=True)
    for seg in raw_segs:
        words = []
        if seg.words:
            for w in seg.words:
                words.append({"word": w.word, "start": float(w.start), "end": float(w.end)})
        segments.append({"start": float(seg.start), "end": float(seg.end), "text": seg.text, "words": words})
else:
    import whisper
    engine = "whisper"
    model = whisper.load_model("small")
    result = model.transcribe(audio_path, language="id", word_timestamps=True)
    for seg in result.get("segments", []):
        words = []
        for w in seg.get("words", []) or []:
            words.append({"word": w.get("word", ""), "start": float(w.get("start", seg["start"])), "end": float(w.get("end", seg["end"]))})
        segments.append({"start": float(seg["start"]), "end": float(seg["end"]), "text": seg.get("text", ""), "words": words})

def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()

all_words = []
for seg in segments:
    if seg["words"]:
        for w in seg["words"]:
            tok = norm(w["word"])
            if tok:
                all_words.append({"tok": tok, "start": w["start"], "end": w["end"]})
    else:
        for tok in norm(seg["text"]).split():
            all_words.append({"tok": tok, "start": seg["start"], "end": seg["end"]})

def score_window(cue_tokens, win_tokens):
    if not cue_tokens or not win_tokens:
        return 0.0
    hits = 0
    for ct in cue_tokens:
        if any(ct == wt or (len(ct) >= 4 and (ct in wt or wt in ct)) for wt in win_tokens):
            hits += 1
    return hits / len(cue_tokens)

found = []
last_idx = 0
for cue in cues:
    cue_tokens = norm(cue).split()
    best_score = 0.0
    best_time = None
    best_idx = last_idx
    win_len = max(len(cue_tokens), 4)
    for i in range(last_idx, max(last_idx + 1, len(all_words))):
        win = [w["tok"] for w in all_words[i:i + win_len + 2]]
        sc = score_window(cue_tokens, win)
        if sc > best_score:
            best_score = sc
            best_time = all_words[i]["start"]
            best_idx = i
    if best_score >= 0.45 and best_time is not None:
        found.append({"time": max(0.0, best_time - 0.15), "score": round(best_score, 3), "matched": True})
        last_idx = best_idx + 1
    else:
        found.append({"time": None, "score": round(best_score, 3), "matched": False})

print(json.dumps({"engine": engine, "found": found}))
`;

  const res = spawnSync(
    "python3",
    ["-c", pyScript, audioPath, JSON.stringify(CUE_PHRASES)],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024, timeout: 600000 }
  );

  if (res.status !== 0) {
    console.warn("Whisper alignment failed, falling back to silencedetect:", res.stderr);
    return null;
  }

  try {
    const parsed = JSON.parse(res.stdout.trim().split(/\r?\n/).pop());
    const matchedCount = parsed.found.filter((f) => f.matched).length;
    if (matchedCount >= 6) {
      const times = parsed.found.map((f, i) =>
        f.matched && f.time !== null ? f.time : APPROX_RATIOS[i] * duration
      );
      return {
        method: `${parsed.engine} (${matchedCount}/9 cues matched)`,
        transitionSeconds: enforceMinSpacing(times, duration),
      };
    }
    console.warn(`Whisper only matched ${matchedCount}/9 cues; falling back to silencedetect.`);
    return null;
  } catch (err) {
    console.warn("Could not parse Whisper output:", err.message);
    return null;
  }
}

function enforceMinSpacing(times, duration) {
  const minGap = Math.min(2.5, duration / 14);
  const result = times.map((t) => Math.max(minGap, Math.min(duration - minGap, t)));

  for (let i = 1; i < result.length; i++) {
    if (result[i] < result[i - 1] + minGap) {
      result[i] = result[i - 1] + minGap;
    }
  }
  for (let i = result.length - 1; i >= 0; i--) {
    const maxAllowed =
      i === result.length - 1 ? duration - minGap : result[i + 1] - minGap;
    if (result[i] > maxAllowed) {
      result[i] = maxAllowed;
    }
  }
  return result;
}

function alignWithSilenceDetect(audioPath, duration) {
  let noiseDb = -32;
  let minDur = 0.35;
  let silences = detectSilences(audioPath, noiseDb, minDur);

  if (silences.length < 9) {
    noiseDb = -28;
    minDur = 0.22;
    silences = detectSilences(audioPath, noiseDb, minDur);
    console.log(
      `Loosened silencedetect threshold to ${noiseDb}dB / ${minDur}s (found ${silences.length} silences).`
    );
  } else {
    console.log(
      `silencedetect (${noiseDb}dB / ${minDur}s) found ${silences.length} silences.`
    );
  }

  const minGap = Math.min(2.5, duration / 14);
  const transitionSeconds = [];
  const usedIndices = new Set();

  for (let i = 0; i < APPROX_RATIOS.length; i++) {
    const target = APPROX_RATIOS[i] * duration;
    const prevTime = i === 0 ? 0 : transitionSeconds[i - 1];
    const windowRadius = Math.max(4.5, duration * 0.045);

    let bestIdx = -1;
    let bestDist = Infinity;

    for (let j = 0; j < silences.length; j++) {
      if (usedIndices.has(j)) continue;
      const mid = silences[j].mid;
      if (mid < prevTime + minGap) continue;
      if (mid > duration - minGap * (APPROX_RATIOS.length - i)) continue;
      const dist = Math.abs(mid - target);
      if (dist <= windowRadius && dist < bestDist) {
        bestDist = dist;
        bestIdx = j;
      }
    }

    if (bestIdx !== -1) {
      usedIndices.add(bestIdx);
      transitionSeconds.push(silences[bestIdx].mid);
    } else {
      transitionSeconds.push(Math.max(prevTime + minGap, target));
    }
  }

  return {
    method: `ffmpeg silencedetect (${noiseDb}dB, ${minDur}s, ${silences.length} pauses)`,
    transitionSeconds: enforceMinSpacing(transitionSeconds, duration),
  };
}

function buildMarks(transitionSeconds, totalFrames) {
  const marks = [0];
  for (const sec of transitionSeconds) {
    let frame = Math.round(sec * FPS);
    const prev = marks[marks.length - 1];
    if (frame <= prev) frame = prev + 1;
    marks.push(frame);
  }
  if (marks[marks.length - 1] >= totalFrames) {
    const stepBack = marks.length - 1;
    for (let i = 1; i < marks.length; i++) {
      marks[i] = Math.min(marks[i], totalFrames - (stepBack - i + 1));
    }
  }
  marks.push(totalFrames);
  return marks;
}

function printSummaryTable(marks, totalFrames, method, sourceName) {
  console.log("\n=== Sinkronisasi Audio BabIltifat ===");
  console.log(`Sumber audio : ${sourceName}`);
  console.log(`Metode sync  : ${method}`);
  console.log(`Total durasi : ${(totalFrames / FPS).toFixed(2)}s (${totalFrames} frame @ ${FPS} fps)\n`);
  console.log("No | Adegan                                | Mulai (s) | Akhir (s) | Durasi (s) | Frame");
  console.log("---|---------------------------------------|-----------|-----------|------------|--------------");
  for (let i = 0; i < 10; i++) {
    const startF = marks[i];
    const endF = marks[i + 1];
    const startS = (startF / FPS).toFixed(2).padStart(9);
    const endS = (endF / FPS).toFixed(2).padStart(9);
    const durS = ((endF - startF) / FPS).toFixed(2).padStart(10);
    const label = SCENE_LABELS[i].padEnd(37);
    console.log(
      `${String(i + 1).padStart(2)} | ${label} | ${startS} | ${endS} | ${durS} | ${startF}–${endF}`
    );
  }
  console.log("");
}

function writeDryRun() {
  const totalFrames = 180 * FPS; // 180s dry-run fallback
  const transitionSeconds = APPROX_RATIOS.map((r) => r * 180);
  const marks = buildMarks(transitionSeconds, totalFrames);
  const payload = {
    hasAudio: false,
    audioPath: OUT_AUDIO_REL,
    fps: FPS,
    durationSeconds: 180,
    totalFrames,
    marks,
    method: "dry-run (no audio found)",
    sourceFile: null,
  };
  fs.mkdirSync(path.dirname(OUT_TIMING_ABS), { recursive: true });
  fs.writeFileSync(OUT_TIMING_ABS, JSON.stringify(payload, null, 2) + "\n", "utf8");
  printSummaryTable(marks, totalFrames, payload.method, "none");
}

function main() {
  const source = findSourceAudio();
  let activeAudioPath = null;
  let sourceName = null;

  if (source) {
    console.log(
      `Found root audio: "${source.name}" (${(source.size / (1024 * 1024)).toFixed(2)} MB)`
    );
    ensureConvertedAudio(source);
    activeAudioPath = OUT_AUDIO_ABS;
    sourceName = source.name;
  } else if (fs.existsSync(OUT_AUDIO_ABS) && fs.statSync(OUT_AUDIO_ABS).size > 0) {
    console.log(`No root audio found; reusing existing ${OUT_AUDIO_REL}`);
    activeAudioPath = OUT_AUDIO_ABS;
    sourceName = OUT_AUDIO_REL;
  } else {
    console.warn("No audio file found in root or public/audio/iltifat_full.mp3. Writing dry-run timing.");
    writeDryRun();
    return;
  }

  const durationSeconds = getDurationSeconds(activeAudioPath);
  const totalFrames = Math.ceil(durationSeconds * FPS);

  // Preserve exact Whisper-aligned timing if already committed (e.g. in CI without Whisper)
  const whisperAlignment = tryWhisperAlignment(activeAudioPath, durationSeconds);
  if (!whisperAlignment && fs.existsSync(OUT_TIMING_ABS)) {
    try {
      const existing = JSON.parse(fs.readFileSync(OUT_TIMING_ABS, "utf8"));
      if (
        existing &&
        existing.hasAudio === true &&
        typeof existing.method === "string" &&
        existing.method.includes("whisper") &&
        Array.isArray(existing.marks) &&
        existing.marks.length === 11 &&
        Math.abs((existing.totalFrames || 0) - totalFrames) <= 5
      ) {
        console.log(
          `Audio converted to ${OUT_AUDIO_REL}; preserving existing exact Whisper marks (${existing.method}).`
        );
        printSummaryTable(
          existing.marks,
          existing.totalFrames,
          `${existing.method} (preserved)`,
          sourceName
        );
        return;
      }
    } catch {
      // ignore invalid JSON and recompute
    }
  }

  const alignment =
    whisperAlignment || alignWithSilenceDetect(activeAudioPath, durationSeconds);

  const marks = buildMarks(alignment.transitionSeconds, totalFrames);

  const payload = {
    hasAudio: true,
    audioPath: OUT_AUDIO_REL,
    fps: FPS,
    durationSeconds: Number(durationSeconds.toFixed(3)),
    totalFrames,
    marks,
    method: alignment.method,
    sourceFile: sourceName,
  };

  fs.mkdirSync(path.dirname(OUT_TIMING_ABS), { recursive: true });
  fs.writeFileSync(OUT_TIMING_ABS, JSON.stringify(payload, null, 2) + "\n", "utf8");
  printSummaryTable(marks, totalFrames, alignment.method, sourceName);
}

main();

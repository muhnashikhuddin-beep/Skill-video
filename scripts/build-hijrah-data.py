#!/usr/bin/env python3
"""
Build src/data/hijrah-timestamps.json from Whisper word-level timestamps.
Applies mandatory spelling corrections, groups words into 2-5 word diagonal
lockup chunks with hero words highlighted, detects the 4 Qur'an ayahs, and
maps all 8 beats with the 20 images + 4 HijrahRouteMap stages.
"""
import json
import math
import re
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
RAW_WHISPER = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/"
    "jetski_remote_agents_3p_devbox/20d584fe-8cde-4478-8da9-0c7850d3af8a/"
    "scratch/raw_whisper.json"
)
OUT_JSON = REPO_ROOT / "src" / "data" / "hijrah-timestamps.json"
MP3_PATH = REPO_ROOT / "public" / "hijrah-madinah.mp3"
FPS = 30
PADDING_END_SEC = 1.5

# Koreksi ejaan wajib pada hasil ASR
SINGLE_WORD_FIXES = {
    "kawar": "kabar",
    "pemoka": "pemuka",
    "quraish": "Quraisy",
    "quroisy": "Quraisy",
    "kuraisy": "Quraisy",
    "makah": "Makkah",
    "asma": "Asma'",
    "ma'abat": "Ma'bad",
    "ma'bat": "Ma'bad",
    "suraqoh": "Suraqah",
    "suroqoh": "Suraqah",
    "surakoh": "Suraqah",
    "kuba": "Quba",
    "onta": "unta",
    "untah": "unta",
    "ansor": "Anshar",
    "ansori": "Anshari",
    "al-ansori": "al-Anshari",
    "ihtiar": "ikhtiar",
    "fuhayroh": "Fuhairah",
    "fuhayra": "Fuhairah",
    "buraydah": "Buraidah",
    "uraykit": "Uraiqith",
    "uraiqit": "Uraiqith",
    "persempunyian": "persembunyian",
    "kampingnya": "kambingnya",
    "terprosok": "terperosok",
    "pengajar": "pengejar",
    "menyesir": "menyisir",
    "gwathur": "Gua Tsur",
    "gw": "gua",
    "soal": "salat",
    "diranjang": "di ranjang",
    "disisa": "Di sisa",
}

MULTI_WORD_FIXES = [
    (r"\bGua\s+Thur\b", "Gua Tsur"),
    (r"\bGua\s+Sur\b", "Gua Tsur"),
    (r"\bGwathur\b", "Gua Tsur"),
    (r"\bAbdullah\s+bin\s+Uraiqit\b", "Abdullah bin Uraiqith"),
    (r"\bAli\s+bin\s+Abi\s+Talib\b", "Ali bin Abi Thalib"),
    (r"\bUmmu\s+Ma'bat\b", "Ummu Ma'bad"),
    (r"\bUmmu\s+Ma'abat\b", "Ummu Ma'bad"),
    (r"\bkaum\s+Ansor\b", "kaum Anshar"),
    (r"\bkaum\s+ansor\b", "kaum Anshar"),
    (r"\bAbu\s+Ayub\s+Al-Ansori\b", "Abu Ayyub al-Anshari"),
    (r"\bAbu\s+Ayub\s+Al-Ansari\b", "Abu Ayyub al-Anshari"),
    (r"\bAbu\s+Ayyub\s+al-Ansori\b", "Abu Ayyub al-Anshari"),
    (r"\b100\s+untah\b", "100 unta"),
    (r"\bsayem\s+bara\b", "sayembara"),
    (r"\bserentak\b", ""),
]

# Frasa hero yang wajib disorot kuning-limau besar
HERO_PHRASES = [
    "Abdullah bin Abi Bakar",
    "Abdullah bin Uraiqith",
    "Abu Ayyub al-Anshari",
    "Ali bin Abi Thalib",
    "Amir bin Fuhairah",
    "12 Rabiul Awal",
    "1 Rabiul Awal",
    "8 Rabiul Awal",
    "satu rabiul awal",
    "delapan rabiul awal",
    "Darun Nadwah",
    "Abu Buraidah",
    "Ummu Ma'bad",
    "Masjid Quba",
    "kaum Anshar",
    "MENGUTAMAKAN AKIDAH",
    "mengutamakan akidah",
    "ikhtiar terbaik",
    "Abu Bakar",
    "Abu Jahl",
    "26 Safar",
    "27 Safar",
    "Gua Tsur",
    "100 unta",
    "70 kaumnya",
    "tiga malam",
    "jalur pesisir",
    "pusat Madinah",
    "Quraisy",
    "Suraqah",
    "Jibril",
    "Asma'",
    "Quba",
]


def get_mp3_duration() -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(MP3_PATH),
        ]
    ).decode().strip()
    return float(out)


def clean_word(w: str) -> str:
    m = re.match(r"^([^\w']*)(.*?)([^\w']*)$", w, re.UNICODE)
    if not m:
        return w
    lead, core, trail = m.groups()
    low = core.lower()
    if low in SINGLE_WORD_FIXES:
        core = SINGLE_WORD_FIXES[low]
    # Hapus kata "serentak" jika muncul
    if core.lower() == "serentak":
        return ""
    return f"{lead}{core}{trail}".strip()


def find_seg_start(segments, keywords, default_val):
    for s in segments:
        txt = s["text"].lower()
        if all(k.lower() in txt for k in keywords):
            return s["start"]
    return default_val


def find_seg_end(segments, keywords, default_val):
    for s in segments:
        txt = s["text"].lower()
        if all(k.lower() in txt for k in keywords):
            return s["end"]
    return default_val


def mark_hero_tokens(words_list):
    """Tandai isHero=True pada kata-kata yang cocok dengan frasa hero."""
    n = len(words_list)
    normalized = [re.sub(r"[^\w'\-]", "", w["word"]).lower() for w in words_list]

    # Urutkan frasa dari terpanjang
    sorted_phrases = sorted(HERO_PHRASES, key=lambda p: len(p.split()), reverse=True)
    used = [False] * n

    for phrase in sorted_phrases:
        tokens = [re.sub(r"[^\w'\-]", "", t).lower() for t in phrase.split()]
        k = len(tokens)
        if k == 0:
            continue
        for i in range(n - k + 1):
            if any(used[i : i + k]):
                continue
            if normalized[i : i + k] == tokens:
                for j in range(i, i + k):
                    words_list[j]["isHero"] = True
                    used[j] = True


def build_chunks(words_list, ayahs):
    """
    Kelompokkan kata di luar rentang ayat menjadi lockup pendek 2–5 kata.
    Jika ada hero phrase berurutan, pastikan seluruh hero phrase berada di chunk
    yang sama dan tetap ringkas (maks 1–2 kata lead-in, 1–2 kata follow-up).
    """
    def in_ayah(t: float) -> bool:
        return any(a["start"] - 0.15 <= t <= a["end"] + 0.15 for a in ayahs)

    filtered = [w for w in words_list if w["word"].strip() and not in_ayah(w["start"])]

    # Terapkan mark_hero_tokens setelah ayat disaring
    for w in filtered:
        w["isHero"] = False
    mark_hero_tokens(filtered)

    chunks = []
    chunk_id = 1
    i = 0
    n = len(filtered)

    while i < n:
        # Kumpulkan minimal 2 hingga maksimal 5 kata, menjaga frasa hero utuh
        start_i = i
        # Cek apakah ada hero word dalam 3 kata ke depan
        hero_pos = -1
        for k in range(i, min(n, i + 3)):
            if filtered[k]["isHero"]:
                hero_pos = k
                break

        if hero_pos != -1:
            # Cari akhir blok hero
            hero_end = hero_pos
            while hero_end + 1 < n and filtered[hero_end + 1]["isHero"]:
                hero_end += 1
            # Tambahkan maksimal 1-2 kata follow-up jika tidak melompat ke hero baru & jeda dekat
            end_i = hero_end + 1
            follow_added = 0
            while (
                end_i < n
                and follow_added < 2
                and not filtered[end_i]["isHero"]
                and (end_i - start_i) < 5
                and (filtered[end_i]["start"] - filtered[end_i - 1]["end"]) < 0.45
            ):
                # Berhenti jika kata sebelumnya diakhiri tanda titik/koma kuat
                if re.search(r"[.!?]$", filtered[end_i - 1]["word"]):
                    break
                end_i += 1
                follow_added += 1
            i = end_i
        else:
            # Chunk transisi putih minimalis: 2-4 kata
            end_i = min(n, i + 3)
            for j in range(i, end_i):
                if j > i and filtered[j]["isHero"]:
                    end_i = j
                    break
                if j > i and (filtered[j]["start"] - filtered[j - 1]["end"]) > 0.5:
                    end_i = j
                    break
                if j > i and re.search(r"[.!?,]$", filtered[j - 1]["word"]):
                    end_i = j
                    break
            if end_i == i:
                end_i = min(n, i + 1)
            i = end_i

        group = filtered[start_i:i]
        for g in group:
            g["chunkId"] = chunk_id
            g["word"] = g["word"].strip()
            chunks.append(g)
        chunk_id += 1

    return chunks


def main():
    raw = json.loads(RAW_WHISPER.read_text(encoding="utf-8"))
    segments = raw["segments"]
    duration = get_mp3_duration()
    total_frames = math.ceil((duration + PADDING_END_SEC) * FPS)

    # Deteksi waktu 4 ayat Al-Qur'an berdasarkan hasil transkripsi
    a1_start = find_seg_start(segments, ["wayam", "kuruna"], 16.4)
    a1_end = find_seg_end(segments, ["wayam", "kuruna"], 22.1)

    a2_start = find_seg_start(segments, ["ja'alna"], 57.0)
    a2_end = find_seg_end(segments, ["ja'alna"], 67.0)

    a3_start = find_seg_start(segments, ["tahzan"], 101.6)
    a3_end = 104.8  # Bacaan ayat berakhir sebelum "Para pelacak pun pulang"
    for s in segments:
        if "tahzan" in s["text"].lower() and s.get("words"):
            for w in s["words"]:
                if re.sub(r"[^\w']", "", w["word"]).lower() in ("para", "pelacak"):
                    a3_end = round(w["start"] - 0.15, 2)
                    break

    a4_start = find_seg_start(segments, ["anzilni"], 188.9)
    a4_end = find_seg_end(segments, ["anzilni"], 195.8)

    ayahs = [
        {
            "ref": "QS. Al-Anfal: 30",
            "arabic": "وَيَمْكُرُونَ وَيَمْكُرُ اللَّهُ وَاللَّهُ خَيْرُ الْمَاكِرِينَ",
            "translation": "Mereka memikirkan tipu daya dan Allah menggagalkan tipu daya itu. Dan Allah sebaik-baik pembalas tipu daya.",
            "start": round(max(0, a1_start - 0.2), 2),
            "end": round(a1_end + 0.3, 2),
        },
        {
            "ref": "QS. Yasin: 9",
            "arabic": "وَجَعَلْنَا مِنْ بَيْنِ أَيْدِيهِمْ سَدًّا وَمِنْ خَلْفِهِمْ سَدًّا فَأَغْشَيْنَاهُمْ فَهُمْ لَا يُبْصِرُونَ",
            "translation": "Dan Kami adakan di hadapan mereka dinding dan di belakang mereka dinding (pula), dan Kami tutup (mata) mereka sehingga mereka tidak dapat melihat.",
            "start": round(max(0, a2_start - 0.2), 2),
            "end": round(a2_end + 0.3, 2),
        },
        {
            "ref": "QS. At-Taubah: 40",
            "arabic": "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا",
            "translation": "Janganlah engkau bersedih, sesungguhnya Allah bersama kita.",
            "start": round(max(0, a3_start - 0.2), 2),
            "end": round(a3_end + 0.25, 2),
        },
        {
            "ref": "QS. Al-Mu'minun: 29",
            "arabic": "رَبِّ أَنْزِلْنِي مُنْزَلًا مُبَارَكًا وَأَنْتَ خَيْرُ الْمُنْزِلِينَ",
            "translation": "Ya Tuhanku, tempatkanlah aku pada tempat yang diberkahi, dan Engkau adalah sebaik-baik pemberi tempat.",
            "start": round(max(0, a4_start - 0.2), 2),
            "end": round(a4_end + 0.25, 2),
        },
    ]

    # Deteksi batas 8 beat
    b1_start = 0.0
    b2_start = find_seg_start(segments, ["jibril"], 22.8)
    b3_start = find_seg_start(segments, ["usai", "bertemu", "abu bakar"], 67.52)
    b4_start = find_seg_start(segments, ["malam", "senin"], 109.2)
    b5_start = find_seg_start(segments, ["hari", "ketiga"], 127.9)
    b6_start = find_seg_start(segments, ["sepekan"], 151.1)
    b7_start = find_seg_start(segments, ["jumat", "12"], 167.2)
    b8_start = find_seg_start(segments, ["hijrah", "mengajarkan"], 195.8)
    end_all = round(duration + PADDING_END_SEC, 2)

    beats = [
        {
            "id": 1,
            "name": "Darun Nadwah & Makar Quraisy",
            "start": b1_start,
            "end": b2_start,
            "ayah": ayahs[0],
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/01-makkah-kuno.png",
                    "start": b1_start,
                    "end": round(b1_start + 5.6, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/02-darun-nadwah.png",
                    "start": round(b1_start + 5.6, 2),
                    "end": b2_start,
                    "motion": "pan-right",
                    "subtitlePosition": "lower-left",
                },
            ],
        },
        {
            "id": 2,
            "name": "Izin Hijrah & Malam Pengepungan",
            "start": b2_start,
            "end": b3_start,
            "ayah": ayahs[1],
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/03-malam-cahaya-wahyu.png",
                    "start": b2_start,
                    "end": round(b2_start + 16.1, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "center",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/04-rumah-malam-pengepungan.png",
                    "start": round(b2_start + 16.1, 2),
                    "end": round(b2_start + 24.0, 2),
                    "motion": "zoom-out",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/05-ranjang-burd-ali.png",
                    "start": round(b2_start + 24.0, 2),
                    "end": round(b2_start + 29.8, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/06-debu-malam-makkah.png",
                    "start": round(b2_start + 29.8, 2),
                    "end": b3_start,
                    "motion": "pan-left",
                    "subtitlePosition": "lower-left",
                },
            ],
        },
        {
            "id": 3,
            "name": "Menuju & Tiga Malam di Gua Tsur",
            "start": b3_start,
            "end": b4_start,
            "ayah": ayahs[2],
            "slides": [
                {
                    "type": "map",
                    "mapStage": 1,
                    "start": b3_start,
                    "end": round(b3_start + 6.5, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/07-gunung-padang-pasir.png",
                    "start": round(b3_start + 6.5, 2),
                    "end": round(b3_start + 14.5, 2),
                    "motion": "pan-right",
                    "subtitlePosition": "mid-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/08-gua-tsur.png",
                    "start": round(b3_start + 14.5, 2),
                    "end": round(b3_start + 22.0, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/09-abdullah-amir-gua.png",
                    "start": round(b3_start + 22.0, 2),
                    "end": round(b3_start + 30.0, 2),
                    "motion": "pan-left",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/10-pelacak-mulut-gua.png",
                    "start": round(b3_start + 30.0, 2),
                    "end": b4_start,
                    "motion": "zoom-out",
                    "subtitlePosition": "top-center",
                },
            ],
        },
        {
            "id": 4,
            "name": "Persiapan Keberangkatan Pesisir",
            "start": b4_start,
            "end": b5_start,
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/11-asma-bekal-unta.png",
                    "start": b4_start,
                    "end": round(b4_start + 7.2, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "map",
                    "mapStage": 2,
                    "start": round(b4_start + 7.2, 2),
                    "end": round(b4_start + 13.0, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/12-padang-pasir-pesisir.png",
                    "start": round(b4_start + 13.0, 2),
                    "end": b5_start,
                    "motion": "pan-right",
                    "subtitlePosition": "mid-left",
                },
            ],
        },
        {
            "id": 5,
            "name": "Suraqah, Ummu Ma'bad & Abu Buraidah",
            "start": b5_start,
            "end": b6_start,
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/13-kuda-suraqah.png",
                    "start": b5_start,
                    "end": round(b5_start + 9.5, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/14-kemah-ummu-mabad.png",
                    "start": round(b5_start + 9.5, 2),
                    "end": round(b5_start + 16.5, 2),
                    "motion": "pan-left",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/15-abu-buraidah-panji.png",
                    "start": round(b5_start + 16.5, 2),
                    "end": round(b5_start + 20.5, 2),
                    "motion": "zoom-out",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "map",
                    "mapStage": 3,
                    "start": round(b5_start + 20.5, 2),
                    "end": b6_start,
                    "motion": "zoom-in",
                    "subtitlePosition": "lower-left",
                },
            ],
        },
        {
            "id": 6,
            "name": "Tiba di Quba & Ali Menyusul",
            "start": b6_start,
            "end": b7_start,
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/16-masjid-quba-madinah.png",
                    "start": b6_start,
                    "end": round(b6_start + 9.8, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/17-ali-kembali-makkah.png",
                    "start": round(b6_start + 9.8, 2),
                    "end": b7_start,
                    "motion": "pan-right",
                    "subtitlePosition": "top-left",
                },
            ],
        },
        {
            "id": 7,
            "name": "Masuk Madinah & Rumah Abu Ayyub",
            "start": b7_start,
            "end": b8_start,
            "ayah": ayahs[3],
            "slides": [
                {
                    "type": "map",
                    "mapStage": 4,
                    "start": b7_start,
                    "end": round(b7_start + 6.5, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/18-sambutan-anshar-madinah.png",
                    "start": round(b7_start + 6.5, 2),
                    "end": round(b7_start + 13.5, 2),
                    "motion": "zoom-in",
                    "subtitlePosition": "top-left",
                },
                {
                    "type": "image",
                    "src": "images/hijrah/19-rumah-abu-ayyub.png",
                    "start": round(b7_start + 13.5, 2),
                    "end": b8_start,
                    "motion": "zoom-out",
                    "subtitlePosition": "top-left",
                },
            ],
        },
        {
            "id": 8,
            "name": "Penutup & Hikmah Hijrah",
            "start": b8_start,
            "end": end_all,
            "slides": [
                {
                    "type": "image",
                    "src": "images/hijrah/20-penutup-sunrise-oasis.png",
                    "start": b8_start,
                    "end": end_all,
                    "motion": "zoom-out",
                    "subtitlePosition": "center",
                },
            ],
        },
    ]

    # Bersihkan kata-kata ASR + normalisasi ejaan wajib
    cleaned_words = []
    for w in raw["words"]:
        cw = clean_word(w["word"])
        if not cw:
            continue
        # Jika hasil koreksi berisi dua kata (mis. "di ranjang", "Gua Tsur"), bagi durasinya
        parts = cw.split()
        if len(parts) == 1:
            cleaned_words.append(
                {
                    "word": parts[0],
                    "start": round(w["start"], 3),
                    "end": round(w["end"], 3),
                    "isHero": False,
                    "chunkId": 0,
                }
            )
        else:
            step = (w["end"] - w["start"]) / len(parts)
            for idx, p in enumerate(parts):
                cleaned_words.append(
                    {
                        "word": p,
                        "start": round(w["start"] + idx * step, 3),
                        "end": round(w["start"] + (idx + 1) * step, 3),
                        "isHero": False,
                        "chunkId": 0,
                    }
                )

    final_words = build_chunks(cleaned_words, ayahs)

    # Tambahkan hint posisi subtitle dari slide aktif
    all_slides = [s for b in beats for s in b["slides"]]
    for w in final_words:
        pos = "top-left"
        for s in all_slides:
            if s["start"] <= w["start"] < s["end"]:
                pos = s["subtitlePosition"]
                break
        w["position"] = pos

    data = {
        "title": "Hijrah Nabi Muhammad SAW ke Madinah",
        "audioFile": "hijrah-madinah.mp3",
        "ambientAudioFile": "audio/hijrah-ambient.mp3",
        "durationSeconds": round(duration, 3),
        "paddingEndSeconds": PADDING_END_SEC,
        "fps": FPS,
        "totalFrames": total_frames,
        "beats": beats,
        "words": final_words,
    }

    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_JSON}")
    print(f"Duration: {duration:.2f}s (+{PADDING_END_SEC}s padding) -> {total_frames} frames @ {FPS}fps")
    print(f"Words: {len(final_words)}, Chunks: {max((w['chunkId'] for w in final_words), default=0)}")
    print("\n--- Ringkasan Timestamp Beat ---")
    for b in beats:
        print(f"Beat {b['id']}: {b['start']:6.2f}s – {b['end']:6.2f}s | {b['name']}")
    print("\n--- Ringkasan 4 Ayat ---")
    for a in ayahs:
        print(f"{a['ref']}: {a['start']:6.2f}s – {a['end']:6.2f}s")


if __name__ == "__main__":
    main()

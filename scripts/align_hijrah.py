#!/usr/bin/env python3
"""
Ground-Truth Forced Alignment for HijrahMadinah.
Uses faster-whisper ONLY for word-level timestamps (start, end), then maps
them sequentially via difflib.SequenceMatcher + linear interpolation onto
the EXACT locked official Indonesian script.

Tokenization strictly preserves apostrophes (' / ’) so names like
"Ummu Ma'bad" and "Asma'" are never split.
"""
import difflib
import json
import math
import re
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
MP3_PATH = REPO_ROOT / "public" / "hijrah-madinah.mp3"
OUT_JSON = REPO_ROOT / "src" / "data" / "hijrah-timestamps.json"
RAW_WHISPER_CACHE = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/"
    "jetski_remote_agents_3p_devbox/20d584fe-8cde-4478-8da9-0c7850d3af8a/"
    "scratch/raw_whisper.json"
)

FPS = 30
PADDING_END_SEC = 1.5

# NASKAH RESMI TERKUNCI (100% apa adanya tanpa mengubah satu kata pun)
OFFICIAL_LINES = [
    "Kamis pagi, 26 Safar, pemuka Quraisy di Darun Nadwah sepakat menjalankan siasat Abu Jahl untuk membunuh Rasulullah lewat pemuda tiap kabilah.",
    "Allah berfirman dalam Surah Al-Anfal ayat 30:",
    "[AYAT_1]",
    "Pagi itu, Jibril mengabarkan makar Quraisy sekaligus membawa izin hijrah.",
    "Siangnya, Nabi segera menemui Abu Bakar untuk menyiapkan keberangkatan, termasuk menyewa pemandu jalan bernama Abdullah bin Uraiqith.",
    "Di malam harinya, yaitu malam Jumat, 27 Safar, 11 pemuka Quraisy mengepung rumah Nabi.",
    "Nabi pun meminta Ali bin Abi Thalib tidur menggantikannya di ranjang, lalu melangkah keluar menaburkan debu sambil membaca Surah Yasin ayat 9:",
    "[AYAT_2]",
    "Usai bertemu Abu Bakar, keduanya berangkat ke Gua Tsur di selatan sebelum fajar.",
    "Baru pada Jumat pagi, Quraisy sadar tertipu, lalu menggelar sayembara 100 unta untuk kepala Rasulillah dan Abu Bakar serta menyebar pelacak.",
    "Selama tiga malam persembunyian, Abdullah bin Abi Bakar rutin mengantar kabar dari Makkah, sementara Amir bin Fuhairah menghapus jejak dengan kambingnya.",
    "Saat para pelacak tiba di mulut gua, Nabi menenangkan Abu Bakar sesuai Surah At-Taubah ayat 40:",
    "[AYAT_3]",
    "Para pelacak pun pulang tanpa melihat keduanya.",
    "Malam Senin, 1 Rabiul Awal, saat pencarian mereda, Abdullah bin Uraiqith tiba membawa dua unta.",
    "Usai Asma', putri Abu Bakar, mengikat bekal, Nabi, Abu Bakar, Amir, dan Abdullah bin Uraiqith bertolak menyisir jalur pesisir.",
    "Sekitar hari ketiga perjalanan, Suraqah mengejar hingga kudanya terperosok dua kali, lalu ia meminta aman dan berbalik menghalau pengejar lain.",
    "Berikutnya, di kemah Ummu Ma'bad, kambing kurus memancarkan susu atas doa Nabi.",
    "Di sisa perjalanan, Abu Buraidah masuk Islam bersama 70 kaumnya.",
    "Sepekan kemudian, Senin 8 Rabiul Awal, mereka tiba di Quba.",
    "Selama empat hari di sana, Nabi mendirikan Masjid Quba, sementara Ali menyusul usai tiga hari di Makkah mengembalikan titipan warga.",
    "Pada hari Jumat, 12 Rabiul Awal, Nabi bertolak dari Quba menuju pusat Madinah.",
    "Usai salat Jumat pertama di tengah perjalanan, beliau memasuki Madinah disambut kaum Anshar.",
    "Unta beliau berhenti di rumah Abu Ayyub al-Anshari, lalu beliau berdoa sesuai Surah Al-Mu'minun ayat 29:",
    "[AYAT_4]",
    "Hijrah mengajarkan kita mengutamakan akidah, melibatkan pemuda, serta memadukan ikhtiar terbaik dengan tawakal penuh.",
]

AYAH_META = {
    "AYAT_1": {
        "id": "AYAT_1",
        "surah": "Surah Al-Anfal",
        "ayah": "Ayat 30",
        "ref": "Surah Al-Anfal • Ayat 30",
        "arabic": "وَيَمْكُرُونَ وَيَمْكُرُ اللَّهُ وَاللَّهُ خَيْرُ الْمَاكِرِينَ",
        "translation": "Mereka memikirkan tipu daya dan Allah menggagalkan tipu daya itu. Dan Allah sebaik-baik pembalas tipu daya.",
    },
    "AYAT_2": {
        "id": "AYAT_2",
        "surah": "Surah Yasin",
        "ayah": "Ayat 9",
        "ref": "Surah Yasin • Ayat 9",
        "arabic": "وَجَعَلْنَا مِنْ بَيْنِ أَيْدِيهِمْ سَدًّا وَمِنْ خَلْفِهِمْ سَدًّا فَأَغْشَيْنَاهُمْ فَهُمْ لَا يُبْصِرُونَ",
        "translation": "Dan Kami adakan di hadapan mereka dinding dan di belakang mereka dinding (pula), dan Kami tutup (mata) mereka sehingga mereka tidak dapat melihat.",
    },
    "AYAT_3": {
        "id": "AYAT_3",
        "surah": "Surah At-Taubah",
        "ayah": "Ayat 40",
        "ref": "Surah At-Taubah • Ayat 40",
        "arabic": "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا",
        "translation": "Janganlah engkau bersedih, sesungguhnya Allah bersama kita.",
    },
    "AYAT_4": {
        "id": "AYAT_4",
        "surah": "Surah Al-Mu'minun",
        "ayah": "Ayat 29",
        "ref": "Surah Al-Mu'minun • Ayat 29",
        "arabic": "رَبِّ أَنْزِلْنِي مُنْزَلًا مُبَارَكًا وَأَنْتَ خَيْرُ الْمُنْزِلِينَ",
        "translation": "Ya Tuhanku, tempatkanlah aku pada tempat yang diberkahi, dan Engkau adalah sebaik-baik pemberi tempat.",
    },
}

# Chunk manual-terstruktur untuk kualitas editorial maksimal (2–5 kata,
# proteksi atomic phrases & penumpukan Surah di atas ayat XX)
SPECIAL_HERO_PHRASES = [
    ("Surah Al-Anfal ayat 30", ["Surah Al-Anfal"], ["ayat 30"]),
    ("Surah Yasin ayat 9", ["Surah Yasin"], ["ayat 9"]),
    ("Surah At-Taubah ayat 40", ["Surah At-Taubah"], ["ayat 40"]),
    ("Surah Al-Mu'minun ayat 29", ["Surah Al-Mu'minun"], ["ayat 29"]),
    ("Abdullah bin Abi Bakar", ["Abdullah bin Abi Bakar"], []),
    ("Abdullah bin Uraiqith", ["Abdullah bin Uraiqith"], []),
    ("Abu Ayyub al-Anshari", ["Abu Ayyub al-Anshari"], []),
    ("Ali bin Abi Thalib", ["Ali bin Abi Thalib"], []),
    ("Amir bin Fuhairah", ["Amir bin Fuhairah"], []),
    ("sayembara 100 unta", ["sayembara 100 unta"], []),
    ("12 Rabiul Awal", ["12 Rabiul Awal"], []),
    ("1 Rabiul Awal", ["1 Rabiul Awal"], []),
    ("8 Rabiul Awal", ["8 Rabiul Awal"], []),
    ("mengutamakan akidah", ["mengutamakan akidah"], []),
    ("ikhtiar terbaik", ["ikhtiar terbaik"], []),
    ("mengantar kabar", ["mengantar kabar"], []),
    ("menghapus jejak", ["menghapus jejak"], []),
    ("Darun Nadwah", ["Darun Nadwah"], []),
    ("Ummu Ma'bad", ["Ummu Ma'bad"], []),
    ("Abu Buraidah", ["Abu Buraidah"], []),
    ("Masjid Quba", ["Masjid Quba"], []),
    ("kaum Anshar", ["kaum Anshar"], []),
    ("Abu Bakar", ["Abu Bakar"], []),
    ("Abu Jahl", ["Abu Jahl"], []),
    ("26 Safar", ["26 Safar"], []),
    ("27 Safar", ["27 Safar"], []),
    ("Gua Tsur", ["Gua Tsur"], []),
    ("70 kaumnya", ["70 kaumnya"], []),
    ("tiga malam", ["tiga malam"], []),
    ("jalur pesisir", ["jalur pesisir"], []),
    ("pusat Madinah", ["pusat Madinah"], []),
    ("tawakal penuh", ["tawakal penuh"], []),
    ("Suraqah", ["Suraqah"], []),
    ("Quraisy", ["Quraisy"], []),
    ("Jibril", ["Jibril"], []),
    ("Asma'", ["Asma'"], []),
    ("Quba", ["Quba"], []),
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


def norm_key(token: str) -> str:
    """Normalisasi ringan untuk pencocokan SequenceMatcher (jaga apostrof)."""
    s = token.lower().replace("’", "'")
    s = re.sub(r"[^\w'\-]", "", s)
    # Penyesuaian ejaan Whisper umum agar anchor alignment makin akurat
    replacements = {
        "kuraisy": "quraisy",
        "quraish": "quraisy",
        "quroisy": "quraisy",
        "makah": "makkah",
        "ma'abat": "ma'bad",
        "ma'bat": "ma'bad",
        "surakoh": "suraqah",
        "suraqoh": "suraqah",
        "suroqoh": "suraqah",
        "kuba": "quba",
        "untah": "unta",
        "onta": "unta",
        "ansor": "anshar",
        "ansori": "anshari",
        "al-ansori": "al-anshari",
        "ihtiar": "ikhtiar",
        "fuhayroh": "fuhairah",
        "buraydah": "buraidah",
        "uraykit": "uraiqith",
        "uraiqit": "uraiqith",
        "gwathur": "tsur",
        "gw": "gua",
        "persempunyian": "persembunyian",
        "kampingnya": "kambingnya",
        "terprosok": "terperosok",
        "pengajar": "pengejar",
        "menyesir": "menyisir",
        "soal": "salat",
        "satu": "1",
        "delapan": "8",
        "seratus": "100",
        "tujuh": "70",
    }
    return replacements.get(s, s)


def tokenize_preserving_apostrophes(text: str) -> list[str]:
    """Pisahkan hanya berdasarkan spasi; apostrof di dalam/akhir kata tetap utuh."""
    return [t for t in text.split() if t.strip()]


def load_or_run_whisper() -> dict:
    if RAW_WHISPER_CACHE.exists():
        return json.loads(RAW_WHISPER_CACHE.read_text(encoding="utf-8"))
    import numpy as np
    from faster_whisper import WhisperModel

    cmd = [
        "ffmpeg",
        "-i",
        str(MP3_PATH),
        "-f",
        "s16le",
        "-acodec",
        "pcm_s16le",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-",
    ]
    raw = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio, language="id", word_timestamps=True, vad_filter=False)
    out = {"duration": info.duration, "words": [], "segments": []}
    for seg in segments:
        ws = []
        if seg.words:
            for w in seg.words:
                item = {"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
                ws.append(item)
                out["words"].append(item)
        out["segments"].append({"start": round(seg.start, 3), "end": round(seg.end, 3), "text": seg.text.strip(), "words": ws})
    RAW_WHISPER_CACHE.parent.mkdir(parents=True, exist_ok=True)
    RAW_WHISPER_CACHE.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    return out


def align_tokens(official_tokens: list[dict], asr_words: list[dict], duration: float):
    """
    Petakan timestamp Whisper ke token resmi menggunakan difflib.SequenceMatcher
    + interpolasi linear untuk token yang tidak terpetakan.
    Token placeholder [AYAT_x] dilewati dari matching teks agar tidak menggeser
    alignment, dan batas waktunya diambil tepat dari celah sebelum/sesudah ayat.
    """
    # Pisahkan token narasi murni untuk alignment
    narr_indices = [i for i, t in enumerate(official_tokens) if not t["isAyahMarker"]]
    narr_keys = [norm_key(official_tokens[i]["word"]) for i in narr_indices]
    asr_keys = [norm_key(w["word"]) for w in asr_words]

    # Saring kata ASR yang berada di dalam bacaan Arab ayat agar tidak mencemari anchor
    sm = difflib.SequenceMatcher(None, narr_keys, asr_keys, autojunk=False)
    mapped: dict[int, tuple[float, float]] = {}

    for block in sm.get_matching_blocks():
        for offset in range(block.size):
            ni = narr_indices[block.a + offset]
            aw = asr_words[block.b + offset]
            mapped[ni] = (float(aw["start"]), float(aw["end"]))

    # Juga tangkap substitusi 1-ke-1 pendek dari get_opcodes() untuk anchor rapat
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "replace" and (i2 - i1) <= 3 and (j2 - j1) <= 3:
            if (i2 - i1) == (j2 - j1):
                for k in range(i2 - i1):
                    ni = narr_indices[i1 + k]
                    if ni not in mapped:
                        aw = asr_words[j1 + k]
                        mapped[ni] = (float(aw["start"]), float(aw["end"]))

    # Interpolasi linear untuk token narasi yang belum terpetakan
    prev_known = -1
    for pos, ni in enumerate(narr_indices):
        if ni in mapped:
            prev_known = pos
            continue
        # Cari known berikutnya
        next_known = -1
        for nxt in range(pos + 1, len(narr_indices)):
            if narr_indices[nxt] in mapped:
                next_known = nxt
                break
        if prev_known == -1 and next_known != -1:
            t_end = mapped[narr_indices[next_known]][0]
            count = next_known
            step = max(0.08, t_end / max(1, count))
            mapped[ni] = (round(pos * step, 3), round((pos + 1) * step, 3))
        elif prev_known != -1 and next_known == -1:
            t_start = mapped[narr_indices[prev_known]][1]
            rem = len(narr_indices) - prev_known - 1
            step = max(0.12, (duration - t_start) / max(1, rem))
            rel = pos - prev_known - 1
            mapped[ni] = (round(t_start + rel * step, 3), round(t_start + (rel + 1) * step, 3))
        elif prev_known != -1 and next_known != -1:
            t_start = mapped[narr_indices[prev_known]][1]
            t_end = mapped[narr_indices[next_known]][0]
            gap_n = next_known - prev_known - 1
            if t_end <= t_start:
                t_end = t_start + 0.12 * gap_n
            step = (t_end - t_start) / gap_n
            rel = pos - prev_known - 1
            mapped[ni] = (round(t_start + rel * step, 3), round(t_start + (rel + 1) * step, 3))

    # Terapkan start/end & pastikan monotonik
    for ni in narr_indices:
        st, en = mapped[ni]
        official_tokens[ni]["start"] = round(st, 3)
        official_tokens[ni]["end"] = round(max(st + 0.06, en), 3)

    # Hitung batas tepat [AYAT_1]..[AYAT_4] dari celah antara kata sebelum & sesudah
    ayahs = []
    for idx, t in enumerate(official_tokens):
        if not t["isAyahMarker"]:
            continue
        prev_tok = official_tokens[idx - 1]
        next_tok = official_tokens[idx + 1]
        # Beri sedikit margin 0.2s agar kartu ayat tenang saat dibacakan
        a_start = round(prev_tok["end"] + 0.15, 2)
        a_end = round(next_tok["start"] - 0.15, 2)
        meta = dict(AYAH_META[t["ayahId"]])
        meta["start"] = a_start
        meta["end"] = a_end
        ayahs.append(meta)

    return ayahs


def group_into_editorial_chunks(narr_words: list[dict]) -> list[dict]:
    """
    Kelompokkan token narasi resmi menjadi lockup editorial 2-5 kata,
    memastikan:
      - frasa khusus (Surah X ayat Y, Ummu Ma'bad, sayembara 100 unta, dst.)
        tidak pernah terpotong lintas chunk;
      - pada penyebutan Surah + ayat, field `isAyatStack` menandai baris
        `ayat XX` wajib ditumpuk tepat DI BAWAH nama suratnya.
    """
    n = len(narr_words)
    clean_lower = [re.sub(r"[^\w'\-]", "", w["word"]).lower().replace("’", "'") for w in narr_words]

    # Tandai rentang frasa spesial
    span_info: dict[int, tuple[int, str, list[str], list[str]]] = {}
    used = [False] * n

    for phrase, hero_lines, follow_lines in SPECIAL_HERO_PHRASES:
        p_toks = [re.sub(r"[^\w'\-]", "", x).lower().replace("’", "'") for x in phrase.split()]
        k = len(p_toks)
        for i in range(n - k + 1):
            if any(used[i : i + k]):
                continue
            if clean_lower[i : i + k] == p_toks:
                span_info[i] = (i + k, phrase, hero_lines, follow_lines)
                for j in range(i, i + k):
                    used[j] = True

    # Reset isHero & assign chunkId
    for w in narr_words:
        w["isHero"] = False
        w["isFollowAyat"] = False
        w["chunkId"] = 0

    out_words = []
    chunk_id = 1
    i = 0

    while i < n:
        if i in span_info:
            sp_end, phrase, hero_lines, follow_lines = span_info[i]
            is_surah_stack = phrase.lower().startswith("surah ")

            if is_surah_stack:
                # Cari 1 kata lead-in sebelumnya jika sudah ada chunk kecil? Tidak,
                # biarkan lead-in sebelumnya atau gabung maksimal 1 kata jika belum terpakai.
                for j in range(i, sp_end):
                    w = dict(narr_words[j])
                    # 2 token terakhir adalah "ayat" + "30" -> follow-up tepat di bawah Surah
                    if j >= sp_end - 2:
                        w["isHero"] = False
                        w["isFollowAyat"] = True
                    else:
                        w["isHero"] = True
                        w["isFollowAyat"] = False
                    w["chunkId"] = chunk_id
                    out_words.append(w)
                chunk_id += 1
                i = sp_end
                continue

            # Tandai frasa hero utuh di satu chunk (plus maks 1 kata follow-up jika pendek & dekat)
            for j in range(i, sp_end):
                w = dict(narr_words[j])
                w["isHero"] = True
                w["chunkId"] = chunk_id
                out_words.append(w)

            # Boleh ambil 1 kata follow-up non-spesial bila bukan akhir kalimat
            extra_added = 0
            j = sp_end
            last_text = narr_words[sp_end - 1]["word"]
            if (
                j < n
                and j not in span_info
                and not used[j]
                and not re.search(r"[.!?:]$", last_text)
                and (j - i) < 5
                and (narr_words[j]["start"] - narr_words[j - 1]["end"]) < 0.42
            ):
                w = dict(narr_words[j])
                w["isHero"] = False
                w["chunkId"] = chunk_id
                out_words.append(w)
                used[j] = True
                extra_added = 1

            chunk_id += 1
            i = sp_end + extra_added
        else:
            # Chunk transisi putih (atau lead-in 1-2 kata sebelum frasa hero)
            start_i = i
            end_i = i
            while end_i < n and end_i not in span_info and (end_i - start_i) < 3:
                if end_i > start_i:
                    if re.search(r"[.!?.,:]$", narr_words[end_i - 1]["word"]):
                        break
                    if (narr_words[end_i]["start"] - narr_words[end_i - 1]["end"]) > 0.48:
                        break
                end_i += 1
            if end_i == start_i:
                end_i = start_i + 1

            # Jika tepat setelah chunk ini ada hero phrase dan chunk ini cuma 1-2 kata tanpa tanda titik,
            # gabungkan menjadi lead-in pada chunk hero berikutnya!
            if (
                end_i in span_info
                and (end_i - start_i) <= 2
                and not re.search(r"[.!?:]$", narr_words[end_i - 1]["word"])
                and (span_info[end_i][0] - start_i) <= 6
            ):
                sp_end, phrase, hero_lines, follow_lines = span_info[end_i]
                is_surah_stack = phrase.lower().startswith("surah ")
                for j in range(start_i, end_i):
                    w = dict(narr_words[j])
                    w["isHero"] = False
                    w["chunkId"] = chunk_id
                    out_words.append(w)
                for j in range(end_i, sp_end):
                    w = dict(narr_words[j])
                    if is_surah_stack and j >= sp_end - 2:
                        w["isHero"] = False
                        w["isFollowAyat"] = True
                    else:
                        w["isHero"] = True
                    w["chunkId"] = chunk_id
                    out_words.append(w)
                chunk_id += 1
                i = sp_end
            else:
                for j in range(start_i, end_i):
                    w = dict(narr_words[j])
                    w["isHero"] = False
                    w["chunkId"] = chunk_id
                    out_words.append(w)
                chunk_id += 1
                i = end_i

    return out_words


def main():
    duration = get_mp3_duration()
    total_frames = math.ceil((duration + PADDING_END_SEC) * FPS)
    raw = load_or_run_whisper()
    asr_words = raw["words"]

    # Bangun token resmi
    official_tokens = []
    official_narr_expected = []
    for line in OFFICIAL_LINES:
        m = re.match(r"^\[(AYAT_\d+)\]$", line.strip())
        if m:
            official_tokens.append(
                {
                    "word": line.strip(),
                    "isAyahMarker": True,
                    "ayahId": m.group(1),
                    "start": 0.0,
                    "end": 0.0,
                }
            )
        else:
            for tok in tokenize_preserving_apostrophes(line):
                official_tokens.append(
                    {
                        "word": tok,
                        "isAyahMarker": False,
                        "ayahId": None,
                        "start": 0.0,
                        "end": 0.0,
                    }
                )
                official_narr_expected.append(tok)

    ayahs = align_tokens(official_tokens, asr_words, duration)

    # Kumpulkan token narasi murni untuk subtitle
    narr_words = [
        {
            "word": t["word"],
            "start": t["start"],
            "end": t["end"],
            "isHero": False,
            "chunkId": 0,
        }
        for t in official_tokens
        if not t["isAyahMarker"]
    ]

    final_words = group_into_editorial_chunks(narr_words)

    # === VALIDASI OTOMATIS WAJIB ===
    reconstructed = " ".join(w["word"] for w in final_words)
    expected_str = " ".join(official_narr_expected)
    assert reconstructed == expected_str, (
        "MISMATCH! Teks subtitle tidak identik 100% dengan naskah resmi!\n"
        f"LEN reconstructed={len(reconstructed)} vs expected={len(expected_str)}"
    )

    # Uji kata-kata kritis
    must_contain = [
        "sayembara 100 unta",
        "mengantar kabar",
        "menghapus jejak",
        "Ummu Ma'bad",
        "Gua Tsur",
        "Abu Ayyub al-Anshari",
    ]
    for phrase in must_contain:
        assert phrase in reconstructed, f"MISSING REQUIRED PHRASE: {phrase}"

    must_not_contain_word = ["bara", "kawar", "ma'bat", "serentak", "untah", "pemoka"]
    lower_tokens = [re.sub(r"[^\w']", "", w["word"]).lower() for w in final_words]
    for bad in must_not_contain_word:
        assert bad not in lower_tokens, f"FOUND FORBIDDEN ASR ARTIFACT: {bad}"

    data = {
        "title": "Hijrah Nabi Muhammad SAW ke Madinah",
        "audioFile": "hijrah-madinah.mp3",
        "ambientAudioFile": "audio/hijrah-ambient.mp3",
        "durationSeconds": round(duration, 3),
        "paddingEndSeconds": PADDING_END_SEC,
        "fps": FPS,
        "totalFrames": total_frames,
        "ayahs": ayahs,
        "words": final_words,
    }

    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("ASSERT PASSED: 100% exact match with locked official script!")
    print(f"Wrote {OUT_JSON}")
    print(f"Duration: {duration:.2f}s (+{PADDING_END_SEC}s padding) -> {total_frames} frames @ {FPS}fps")
    print(f"Words: {len(final_words)}, Chunks: {max(w['chunkId'] for w in final_words)}")
    print("\n--- Batas Waktu 4 Ayat ---")
    for a in ayahs:
        print(f"  {a['id']} ({a['surah']} / {a['ayah']}): {a['start']:6.2f}s – {a['end']:6.2f}s")


if __name__ == "__main__":
    main()

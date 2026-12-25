---
name: video-edukasi-remotion
description: Panduan membuat dan memperbarui video edukasi monolog/slide vertikal di Remotion dengan alur Audio-First (prioritas Whisper + fallback silencedetect), animasi teks bertahap sesuai suara, latar kertas lucek 60-30-10, tipografi Arab Amiri, strict TypeScript, dan CI GitHub Actions anti-gagal.
---

# Skill: Video Edukasi Remotion (Format Monolog / Slide)

Gunakan aturan ini setiap kali diminta membuat atau memperbarui video edukasi monolog/slide di repo `Skill-video`.

> **Catatan Format:** Jika diminta membuat video **dialog 2 pembicara** (tanya-jawab atau debat fikih), ikuti aturan di [`.agent/skills/dialog-fikih/SKILL.md`](../dialog-fikih/SKILL.md), bukan file ini.

## 1. Perlindungan Aset Lama & Pemisahan File
- Sebelum mengubah apa pun, audit struktur repo (`package.json`, `src/Root.tsx`, `public/`, `scripts/`, `.github/workflows/`).
- **Jangan menghapus, menimpa, atau mengubah** komposisi lama, audio lama, script lama, atau konfigurasi skill lama.
- Pisahkan file baru khusus tiap video agar tidak bentrok:
  - Script sinkronisasi: `scripts/sync-<nama>.mjs`
  - Data konten & palet warna: `src/config/<nama>Data.ts`
  - Timing hasil sinkronisasi: `src/config/<nama>Timing.json`
  - Komponen komposisi: `src/scenes/<Nama>Video.tsx`
  - Audio hasil konversi otomatis (di-gitignore): `public/audio/<nama>_full.mp3`
- Jangan downgrade atau mengganti versi `remotion` yang sudah terpasang.

## 2. Alur Audio-First & Sinkronisasi Presisi (Anti-Geser)
1. **Penanganan file audio root:**
   - Cari file audio utama di root repo (`.wav`, `.mp3`, `.m4a`, `.ogg`, `.flac`, `.aac`, `.opus`, `.webm`). Jangan memindahkan, mengganti nama, atau menghapus file audio asli di root agar tetap terlacak git.
   - Konversi audio non-MP3 via `ffmpeg` menjadi MP3 mono `44.1 kHz` (`-codec:a libmp3lame -q:a 3`) ke `public/audio/<nama>_full.mp3`, lalu tambahkan path hasil konversi tersebut ke `.gitignore`.
   - Baca durasi presisi dengan `ffprobe` lalu hitung `totalFrames = Math.ceil(duration * 30)`.
2. **Prioritas sinkronisasi titik transisi:**
   - **Prioritas 1 (direkomendasikan):** Gunakan `faster-whisper` atau `whisper` (`language="id"`, `word_timestamps=True`) untuk mendapatkan timestamp eksak tiap kalimat/kata kunci agar tidak terjadi pergeseran di tengah video.
     - *Tip kompatibilitas PyAV:* jika `faster-whisper` gagal karena `TypeError: open() got an unexpected keyword argument 'metadata_errors'`, decode audio menggunakan `ffmpeg` ke PCM `s16le` 16 kHz mono → array `float32` numpy lalu kirim langsung ke `model.transcribe(audio_np, ...)`.
   - **Prioritas 2 (fallback):** Gunakan `ffmpeg -af silencedetect` (mis. `-32dB`, `0.35s`, melonggar ke `-28dB`, `0.22s`) hanya jika Whisper tidak tersedia.
3. **Proteksi `marks` di GitHub Actions CI:**
   - Script `sync-<nama>.mjs` **wajib mempertahankan** `marks` berbasis Whisper yang sudah ada di `<nama>Timing.json` apabila dijalankan di runner CI yang tidak memiliki Whisper (cukup konversi/salin file audio saja). Jangan sampai CI menimpa timing presisi dengan `silencedetect`.
4. **Kunci urutan & durasi komposisi:**
   - Susunan `<Sequence>`, nilai `from`, dan `durationInFrames` tiap adegan wajib mengikuti `marks` dari `<nama>Timing.json`.
   - Putar `<Audio src={staticFile(timing.audioPath)} />` hanya ketika `hasAudio === true`.

## 3. Animasi Teks Bertahap Sesuai Suara (*Progressive Reveal*)
- **Jangan** menampilkan semua isi adegan sekaligus pada frame 0.
- Petakan **setiap elemen** (badge, judul, ayat/*syahid*, kapsul transisi, simpul diagram, syarat, kartu perbandingan *Asal* → *Beralih ke*, keterangan, dan kutipan penutup) ke detik ucapannya masing-masing.
- Gunakan helper `toLocalFrame(absSec, sceneStartFrame, fps)` dan komponen `<Reveal atFrame={...}>` berbasis `spring` lembut (fade + pergeseran vertikal halus) sehingga visual terasa hidup dan benar-benar mengikuti ritme narasi.

## 4. Tipografi Arab & Indonesia Wajib
- **Teks Arab** (ayat Al-Qur'an, hadis, syair, ibarat kitab, atau istilah kunci):
  - Font: `@remotion/google-fonts/Amiri` (bobot `400` dan `700`, subset `arabic` & `latin`)
  - `direction: 'rtl'`
  - `unicodeBidi: 'isolate'`
  - `lineHeight: 1.9` (atau `1.85`–`1.9` agar harakat atas/bawah tidak terpotong)
  - `letterSpacing: 0`
  - Pertahankan harakat/syakal lengkap dan persis sesuai rujukan.
- **Teks Indonesia / label / UI:**
  - Font: `@remotion/google-fonts/PlusJakartaSans` (bobot `400`–`700`, subset `latin`).

## 5. Gaya Visual: Editorial Minimalis & Kertas Lucek (60-30-10)
- Pilih suasana *light-mode* yang hangat, tenang, dan mudah dibaca tanpa gradien neon:
  - **Opsi Kertas Lucek (Aged/Crumpled Paper — disarankan untuk nuansa kitab/balaghah):**
    - 60% latar perkamen tua `#EAE0CC` dengan kartu permukaan hangat `#F6EFE1` dan border `#CEC0A6`.
    - Tekstur SVG inline: lipatan/crumple (`feTurbulence` + `feDiffuseLighting`), serat/bintik kertas halus, bercak aging lembut, garis lipatan diagonal halus, dan vignette sepia.
    - *Catatan performa CI:* filter SVG `feTurbulence` memperpanjang waktu render CPU di GitHub Actions. Untuk video panjang (>3 menit), pertimbangkan memakai tekstur gambar statis ter-rasterisasi jika waktu render terlalu lama.
  - **Opsi Editorial Bersih:** latar kertas hangat `#FAF9F5`, kartu `#FFFFFF`, border `#E5E2D9`.
  - 30% tinta gelap (`#23201B` / `#1F2421`) untuk teks utama dan `#5C5447` / `#5D6560` untuk teks pendukung.
  - 10% aksen hijau zamrud kalem (`#185549` / `#1B5E52`) untuk sorotan aktif, serta amber hangat (`#8A5B1E` / `#9A6B26`) khusus untuk bentuk asal/kontras (*muqtadha al-zhahir*).
- Utamakan **diagram SVG minimalis** (mis. segitiga relasi, panah transisi, garis progres footer) agar tajam di resolusi `1080×1920`.
- Berikan *whitespace* dan padding aman untuk Shorts/Reels/TikTok.

## 6. Sinkronisasi Dalil, Ayat & Istilah
- Satu naskah final adalah acuan tunggal (*single source of truth*).
- Teks Arab, terjemahan, dan sumber rujukan di layar wajib **sama persis** dengan yang diucapkan di voiceover (tanpa selisih surat/ayat/kitab).

## 7. Standar TypeScript Ketat & GitHub Actions Anti-Gagal
- **Strict TypeScript (`tsc --noEmit`):**
  - Komponen utama yang didaftarkan ke `<Composition>` di `src/Root.tsx` sebaiknya bertipe `React.FC<Record<string, unknown>>` (lalu divalidasi/di-cast ke interface timing di dalam komponen) agar tidak terkena error `TS2322` (`not assignable to LooseComponentType<Record<string, unknown>>`).
- **Workflow `.github/workflows/render.yml`:**
  - Daftarkan seluruh ID komposisi dari `src/Root.tsx` ke input `type: choice` (`workflow_dispatch`).
  - Pasang `ffmpeg` dan library sistem Chromium pada runner Ubuntu, lalu jalankan `npx remotion browser ensure`.
  - Jalankan script sinkronisasi audio secara kondisional hanya untuk komposisi terkait (`if: ${{ github.event.inputs.composition == '<Id>' }}`).
  - Pertahankan flag render khusus (mis. `--gl=angle` untuk komposisi 3D/WebGL, `--codec=h264 --crf=20` untuk video edukasi H.264).
  - Unggah hasil MP4 via `actions/upload-artifact@v4` dengan `if-no-files-found: error`.
  - Validasi sintaks YAML sebelum commit.

## 8. Validasi, Push & Render Wajib
1. Jalankan `npx tsc --noEmit` dan pastikan lulus **0 error**.
2. Cek `git status` dan `git check-ignore` (file audio asli root & `*Timing.json` terlacak git; `node_modules/`, `out/`, dan `public/audio/<nama>_full.mp3` terabaikan).
3. Commit dan push ke branch `main`.
4. Jika `gh` tersedia dan login, picu workflow render untuk ID komposisi terkait dan pantau hingga `success`, lalu verifikasi artifact MP4 siap diunduh.

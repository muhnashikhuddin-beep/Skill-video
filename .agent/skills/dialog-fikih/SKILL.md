---
name: dialog-fikih-remotion
description: Panduan membuat video edukasi fikih format dialog 2 pembicara di Remotion dengan sinkronisasi audio-first (Whisper / silencedetect), animasi teks bertahap sesuai suara, diagram lokasi SVG, latar kertas hangat/lucek, dan tipografi Arab Amiri.
---

# Skill: Video Edukasi Fikih (Format Dialog 2 Pembicara)

Gunakan aturan ini setiap kali diminta membuat atau memperbarui video Remotion berformat dialog/tanya-jawab (2 pembicara) di repo `Skill-video`.

> **Catatan Format:** Jika diminta membuat video **monolog/slide edukasi 1 pembicara**, ikuti aturan di [`.agent/skills/edu-short-video/skill.md`](../edu-short-video/skill.md).

## 1. Alur Audio-First & Sinkronisasi Presisi
1. **Cek & lindungi file audio:** Cari file audio utama di `public/audio/` atau di root repo (mis. `voiceover.wav`, `dialog.wav`, atau potongan `01_penanya.wav`, `02_penjawab.wav`, dst.). Jangan menghapus aset atau komposisi lama.
2. **Ekstrak durasi & titik pergantian bicara:**
   - Gunakan `ffprobe` untuk mendapatkan durasi total audio yang akurat (jangan menebak dari jumlah kata).
   - **Prioritas 1 (untuk 1 audio utuh):** bila `faster-whisper` / `whisper` tersedia, gunakan *word/segment timestamps* bahasa Indonesia untuk menandai pergantian pembicara & kemunculan kartu ibarat tepat pada ucapan. (Jika `PyAV` bermasalah dengan `metadata_errors`, decode lewat `ffmpeg` ke PCM `s16le` 16 kHz mono → array numpy `float32`.)
   - **Prioritas 2 (fallback):** gunakan `ffmpeg -af silencedetect` jika Whisper tidak tersedia.
   - Jika audio dipecah per giliran bicara, jumlahkan durasi asli tiap file untuk menentukan `from` dan `durationInFrames` masing-masing `<Sequence>`.
3. **Proteksi timing di CI:** jika `marks`/timing presisi sudah di-commit, jangan biarkan script sinkronisasi di GitHub Actions menimpanya dengan hasil `silencedetect`.
4. **Kunci total durasi komposisi:** Pastikan `durationInFrames` pada `<Composition>` di `Root.tsx` sama dengan total durasi audio (`fps: 30`), dan pasang `<Audio src={staticFile('audio/...')} />`.

## 2. Tata Letak Dialog & Animasi Bertahap
- **Gaya visual:** Bersih, tenang, *light-mode* bernuansa kertas hangat atau *kertas lucek* (`#EAE0CC` dengan kartu `#F6EFE1`, tekstur SVG `feTurbulence` ringan, dan kontras teks tinggi).
- **2 Badge Pembicara:** Tampilkan dua kotak/label nama di bagian atas atau bawah layar (mis. `Penanya` & `Penjawab`, atau `Mu'tarid` & `Mujib`).
  - Pembicara yang **aktif** menyala (warna aksen utama + animasi garis *waveform* SVG sederhana).
  - Pembicara yang **diam** sedikit meredup (`opacity: 0.45`).
- **Teks Dialog / Poin Bertahap:** Munculkan teks, subtitle, atau poin bahasan **bertahap sesuai suara** (fade + geser vertikal `spring` halus), bukan langsung tampil seluruhnya di awal giliran bicara.

## 3. Diagram Lokasi Visual (Wajib untuk Bab Letak/Batas Fisik)
- Jika topik membahas **letak, batas, atau gerakan fisik** (seperti batas wajah, *'idzar* / *ati-ati*, tangan, kaki, atau gerakan shalat):
  - Wajib tampilkan **diagram siluet SVG minimalis** (netral, sopan, tanpa detail wajah berlebihan) di area tengah layar.
  - Gunakan warna *highlight* lembut dan garis panah berlabel untuk menyoroti area spesifik yang sedang dibicarakan.
  - Jika pengguna menyediakan gambar ilustrasi di `public/assets/`, gunakan gambar tersebut sebagai dasar lalu tambahkan *overlay highlight* SVG di atas koordinat yang tepat.

## 4. Tipografi Arab & Kartu Rujukan
- Semua lafadz Arab (ayat, hadis, istilah fikih, atau ibarat kitab) wajib menggunakan:
  - Font: `@remotion/google-fonts/Amiri` (bobot `400` & `700`, subset `arabic` & `latin`)
  - `direction: 'rtl'`
  - `unicodeBidi: 'isolate'`
  - `lineHeight: 1.9`
  - `letterSpacing: 0`
- Jika naskah merujuk kitab fikih, Al-Qur'an, atau hadis, tampilkan **kartu ibarat ringkas** (teks Arab berharakat + terjemahan singkat miring + nama kitab/juz/halaman) tepat saat rujukan tersebut disebutkan.

## 5. Strict TypeScript, CI & Workflow Git
- Untuk komponen `<Composition>` di `src/Root.tsx` dengan `strict: true`, gunakan tipe props `React.FC<Record<string, unknown>>` agar terhindar dari `TS2322`.
- Pastikan ID komposisi terdaftar di input `choice` pada `.github/workflows/render.yml` (pertahankan flag `--gl=angle` untuk komposisi 3D/WebGL).
- Sebelum selesai, selalu jalankan `npx tsc --noEmit` (wajib 0 error), validasi YAML workflow bila diubah, commit dan push perubahan ke branch `main`.

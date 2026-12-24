---
name: video-edukasi-remotion
description: Panduan membuat dan memperbarui video edukasi monolog/slide di Remotion dengan alur Audio-First, sinkronisasi otomatis, desain minimalis, dan tipografi Arab Amiri.
---

# Skill: Video Edukasi Remotion (Format Monolog / Slide)

Gunakan aturan ini setiap kali diminta membuat atau memperbarui video edukasi monolog/slide di repo `Skill-video`.

> **Catatan Format:** Jika diminta membuat video **dialog 2 pembicara** (tanya-jawab atau debat fikih), ikuti aturan di **`SKILL_DIALOG.md`**, bukan file ini.

## 1. Alur Audio-First & Sinkronisasi Otomatis
1. **Cek file audio lebih dulu:** Sebelum menyusun atau mengubah `<Sequence>`, cek file audio utama di `public/audio/` (mis. `voiceover.wav` atau `voiceover.mp3`). Jika file masih berada di root repo, pindahkan ke `public/audio/` (buat foldernya bila belum ada).
2. **Ekstrak durasi & jeda otomatis:**
   - Gunakan `ffprobe` untuk membaca durasi total audio secara akurat (jangan menebak durasi dari jumlah kata di naskah).
   - Gunakan `ffmpeg -af silencedetect` untuk mendeteksi jeda pergantian kalimat/topik.
   - Jangan memasang *library* berat baru (seperti Whisper) jika belum tersedia di environment.
3. **Kunci urutan & durasi komposisi:**
   - Susunan `<Sequence>`, nilai `from`, dan `durationInFrames` tiap adegan wajib mengikuti isi serta timing yang diucapkan di audio.
   - Pastikan total `durationInFrames` pada `<Composition>` di `Root.tsx` sesuai dengan durasi asli audio (`fps: 30`), dan pasang `<Audio src={staticFile('audio/...')} />`.

## 2. Sinkronisasi Dalil, Ayat & Istilah
- Satu naskah final adalah acuan tunggal (*single source of truth*).
- Jika narasi menyebut ayat Al-Qur'an, hadis, atau istilah fikih tertentu, pastikan teks yang tampil di layar (teks Arab, terjemahan, dan sumber rujukan) **sama persis** dengan yang diucapkan di voiceover.
- Pastikan tidak ada selisih sumber (misalnya audio membaca QS. Fushshilat: 37 sementara layar menampilkan hadis).

## 3. Tipografi Arab Wajib
Setiap teks Arab (ayat Al-Qur'an, hadis, ibarat kitab, atau istilah fikih) wajib menggunakan gaya berikut:
- Font: `Amiri`
- `direction: 'rtl'`
- `lineHeight: 1.9`
- `letterSpacing: 0`
- Tampilkan harakat lengkap untuk ayat, hadis, dan istilah kunci.

## 4. Gaya Visual Minimalis
- Gunakan tampilan *light-mode* yang bersih, tenang, dan mudah dibaca (latar hangat/netral seperti kertas atau putih gading, kontras teks tinggi, tanpa ornamen berlebihan).
- Untuk penjelasan konsep, urutan, atau batas fisik, utamakan **ikon/diagram SVG minimalis** yang dibuat langsung lewat kode agar ringan dan tajam saat dirender di GitHub Actions.
- Gunakan animasi transisi yang halus dan sederhana (*fade*, *spring* ringan) yang tidak mengganggu fokus baca.

## 5. Validasi & Git Workflow (Hemat Kuota)
- Gunakan eksekusi langsung dan ringkas tanpa memasang dependensi yang tidak perlu.
- Sebelum selesai, **wajib jalankan** `npx tsc --noEmit` dan pastikan lulus **0 error**.
- Setelah lolos pengecekan, lakukan `git add`, `commit`, dan `push` ke branch `main`.

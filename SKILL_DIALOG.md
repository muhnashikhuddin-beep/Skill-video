---
name: dialog-fikih-remotion
description: Panduan membuat video edukasi fikih format dialog 2 pembicara di Remotion dengan sinkronisasi audio-first, diagram lokasi SVG, dan tipografi Arab Amiri.
---

# Skill: Video Edukasi Fikih (Format Dialog 2 Pembicara)

Gunakan aturan ini setiap kali diminta membuat atau memperbarui video Remotion berformat dialog/tanya-jawab (2 pembicara) di repo `Skill-video`.

## 1. Alur Audio-First & Sinkronisasi Otomatis
1. **Cek file audio lebih dulu:** Cari file audio utama di `public/audio/` (mis. `voiceover.wav`, `dialog.wav`, atau potongan `01_penanya.wav`, `02_penjawab.wav`, dst.). Jika file masih berada di root repo, pindahkan ke `public/audio/` (buat foldernya bila belum ada).
2. **Ekstrak durasi & jeda otomatis:**
   - Gunakan `ffprobe` untuk mendapatkan durasi total audio yang akurat (jangan menebak durasi dari jumlah kata).
   - Jika menggunakan 1 file audio utuh, gunakan `ffmpeg -af silencedetect` untuk mendeteksi jeda pergantian pembicara/kalimat.
   - Jika audio dipecah per giliran bicara, jumlahkan durasi asli tiap file untuk menentukan `from` dan `durationInFrames` masing-masing `<Sequence>`.
3. **Kunci total durasi komposisi:** Pastikan `durationInFrames` pada `<Composition>` di `Root.tsx` sama dengan total durasi audio (dalam `fps: 30`), dan pasang `<Audio src={staticFile('audio/...')} />`.

## 2. Tata Letak Dialog Minimalis (Tanpa Avatar Rumit)
- **Gaya visual:** Bersih, tenang, *light-mode* (latar hangat/netral seperti kertas atau putih gading), kontras teks tinggi, tanpa ornamen berlebihan.
- **2 Badge Pembicara:** Tampilkan dua kotak/label nama di bagian atas atau bawah layar (mis. `Penanya` & `Penjawab`, atau `Mu'tarid` & `Mujib`).
  - Pembicara yang **aktif** menyala (warna aksen utama + animasi garis *waveform* SVG sederhana).
  - Pembicara yang **diam** sedikit meredup (`opacity: 0.45`).
- **Subtitle / Teks Dialog:** Tampilkan ringkasan atau kalimat inti yang sedang diucapkan dengan animasi masuk/keluar halus (*fade/spring* ringan), tanpa memenuhi layar.

## 3. Diagram Lokasi Visual (Wajib untuk Bab Letak/Batas Fisik)
- Jika topik membahas **letak, batas, atau gerakan fisik** (seperti batas wajah, *'idhar* / *ati-ati*, tangan, kaki, atau gerakan shalat):
  - Wajib tampilkan **diagram siluet SVG minimalis** (netral, sopan, tanpa detail wajah berlebihan) di area tengah layar.
  - Gunakan warna *highlight* lembut dan garis panah berlabel untuk menyoroti area spesifik yang sedang dibicarakan.
  - Jika pengguna menyediakan gambar ilustrasi di `public/assets/`, gunakan gambar tersebut sebagai dasar lalu tambahkan *overlay highlight* SVG di atas koordinat yang tepat.

## 4. Tipografi Arab & Kartu Rujukan
- Semua lafadz Arab (ayat, hadis, istilah fikih, atau ibarat kitab) wajib menggunakan:
  - Font: `Amiri`
  - `direction: 'rtl'`
  - `lineHeight: 1.9`
  - `letterSpacing: 0`
- Jika naskah merujuk kitab fikih, Al-Qur'an, atau hadis, tampilkan **kartu ibarat ringkas** (teks Arab berharakat + terjemahan singkat miring + nama kitab/juz/halaman) tepat saat rujukan tersebut disebutkan.

## 5. Validasi Wajib & Hemat Kuota
- Jangan memasang *library* berat baru (seperti Whisper) jika belum ada di environment; cukup gunakan `ffprobe` dan `ffmpeg silencedetect`.
- Sebelum selesai, selalu jalankan `npx tsc --noEmit` (wajib 0 error).
- Commit dan push perubahan ke branch `main`.

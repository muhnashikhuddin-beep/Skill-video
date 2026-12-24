---
name: edu-short-video
description: Membuat video animasi pendek edukasi sains/falak (45 detik, 9:16) berbasis kode dengan Remotion, diagram SVG presisi, gaya minimalis modern light-mode, dan sinkronisasi narasi per adegan.
---

# Skill: Edu Short Video — Sains & Falak (Remotion)

## Tujuan
Menghasilkan video edukasi vertikal berdurasi 35–50 detik yang menjelaskan satu konsep sebab-akibat secara visual, bersih, dan akurat tanpa efek berlebihan.

## Standar Teknis & Visual
- **Stack:** Remotion (React + TypeScript + inline SVG).
- **Kanvas:** `1080x1920` px (9:16), `30 fps`, target total `1350 frame` (45 detik).
- **Sistem Warna 60-30-10 (Light Mode):**
  - **60% Latar:** `#F8FAFC` (putih kebiruan bersih).
  - **30% Teks & Garis Utama:** `#1E293B` (slate gelap) & `#64748B` (sekunder).
  - **10% Aksen Tunggal:** `#2563EB` (biru edukasi untuk penekanan kata/sudut) + `#D97706` (khusus indikator cahaya/matahari).
- **Tipografi & Safe Zone:**
  - Judul adegan: `64–72px` Bold.
  - Teks isi: minimal `38–44px` Regular/Medium.
  - Safe zone: margin atas `120px`, margin kiri/kanan `72px`, margin bawah `200px` (aman dari tombol/caption Reels & Shorts).
- **Aturan Teks & Animasi:**
  - Maksimal 12 kata tampil bersamaan di layar.
  - Gunakan `interpolate()` dengan `Easing.out(Easing.cubic)` atau `spring({ damping: 200 })` untuk gerakan tenang dan presisi.

## Alur Kerja Wajib
1. **Rancang `storyboard.md` lebih dulu:** Tulis 4 adegan (*Hook → Konsep Inti → Simulasi Diagram → Ringkasan*) lengkap dengan durasi frame, teks layar, gerakan SVG, dan naskah *voiceover*. Minta persetujuan pengguna sebelum *coding*.
2. **Buat `src/config/theme.ts` dan `src/components/SlideLayout.tsx`:** Pusatkan seluruh warna, font, dan *safe zone* agar konsisten di semua adegan.
3. **Bangun diagram di `src/components/`:** Semua visual (lingkaran, garis lintang, arah bayangan, panah) dibuat dengan SVG murni berparameter (props) agar bisa dianimasikan frame demi frame.
4. **Susun tiap adegan di `src/scenes/` dan rakit di `src/Root.tsx`:** Pastikan `<Sequence from={...} durationInFrames={...}>` berurutan tanpa celah hitam (*black frame*).
5. **Verifikasi Audio & Build:**
   - Jika `public/audio/voiceover.mp3` belum ada, gunakan perkiraan kecepatan baca ~2,5 kata/detik dan tandai komentar `// TODO: sync audio`.
   - Jalankan `npx tsc --noEmit` untuk memastikan nol error TypeScript.
   - Berikan perintah preview (`npx remotion studio`) dan render (`npx remotion render src/index.ts EduFalak out/edu-falak.mp4`).

## Larangan
- Dilarang memakai ukuran teks di bawah `36px`.
- Dilarang menambahkan latar neon, efek *glitch*, atau transisi *bounce* agresif.
- Dilarang mengambil aset gambar dari URL eksternal tanpa verifikasi lokal di folder `public/`.

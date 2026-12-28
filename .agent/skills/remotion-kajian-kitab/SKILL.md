---
name: remotion-kajian-kitab
description: Panduan membuat video edukasi vertikal Remotion (1080×1920) bertema kajian Islam, akidah, dan hadis yang menampilkan scan ibarot kitab asli (deteksi baris, potongan terverifikasi, ketebalan asli), animasi cover kitab mengecil ke atas lalu transisi keluar ibarot, efek stabilo kuning kanan-ke-kiri, dan pemilihan ilustrasi variatif dari seluruh folder public/images/. Gunakan saat pengguna meminta membuat video kajian/dalil/kitab dari file audio dan screenshot halaman atau sampul kitab.
---
# Remotion Kajian Kitab V2 (Cover Kitab → Ibarot Tajam + Stabilo RTL)

Gunakan skill ini saat membuat video edukasi vertikal (Reels/Shorts/TikTok, `1080×1920`, `30 fps`) di repo `Skill-video` dari file audio narasi dan rujukan kitab asli.

## 1. Cari Gambar di Seluruh `public/images/` (Jangan Terpaku Satu Folder)
- **Wajib** telusuri **seluruh** subfolder di `public/images/` (mis. `hijrah/`, `bilal/part1..part5/`, `ammar/`, `hushun/`, serta file root `public/images/`).
- Pilih ilustrasi yang paling **relevan secara naratif** dan **variatif** untuk tiap adegan (mis. tenda/kambing untuk kisah jamuan, pasukan di lembah untuk kisah perang, suasana kota Madinah untuk riwayat di Madinah, bekal unta untuk perjalanan, matahari terbit di oasis untuk penutup).
- Pertahankan opacity gambar latar cukup terlihat (`~0.88` untuk adegan ilustrasi, `~0.55` untuk adegan scan kitab) dengan lapisan krem tipis (`rgba(245, 239, 230, 0.24–0.52)`) agar ilustrasi tetap hidup dan teks tetap tajam terbaca.

## 2. Pemeriksaan ibarat V2

Jalankan dari akar repo dengan Node 22.13+ dan npm. Dependensi alat terpisah dari proyek Remotion. Gunakan folder baru untuk setiap percobaan.

```sh
S=.agent/skills/remotion-kajian-kitab
npm install --prefix "$S" --no-package-lock
npm test --prefix "$S"
IMG=public/images/mukjizat-part2/kitab-hushun-hlm91-full.png
node "$S/scan.cjs" "$IMG" out/peta
node "$S/scan.cjs" "$IMG" out/kutipan "$S/hlm91.json"
```

1. Pilih sumber paling alami. Bandingkan screenshot dan scan pada lebar tayang yang sama. Pertahankan sumber asli di lokasi aman. Jangan unggah tangkapan layar pribadi atau antarmuka pengguna ke repo publik tanpa izin.
2. Jalankan pemetaan tanpa JSON. Baca `lines.png` dan `report.json`. Angka biru adalah ID baris mulai 1. Merah menandai baris meragukan atau calon nomor halaman. Alat memakai kerapatan tinta dan celah, tanpa OCR. Gambar dengan banyak halaman memilih isi setelah calon nomor halaman pertama sampai sebelum nomor berikutnya. Periksa pilihan ini karena judul pendek juga bisa terdeteksi. Jika ada UI, kolom ganda, latar gelap atau baris menyatu, pilih ulang sumber satu kolom atau potong salinan secara manual dan petakan ulang.
3. Baca sendiri ibarat dan dengarkan narasi. Buat JSON baru mengikuti `hlm91.json`. Isi `first` dan `last` termasuk kedua baris batas, `width` sesuai lebar aktual gambar di video. Untuk setiap penggalan satu baris, catat `phrase` persis sesuai kitab, `line`, batas kiri `x1` dan kanan `x2` pada celah kata dalam piksel gambar sumber berorientasi benar, serta `delaySec` relatif awal adegan. Batas kanan eksklusif. Pisahkan frasa yang turun baris. Koordinat contoh hanya berlaku untuk gambar contoh. Alat merapikan batas mengikuti tinta, tetapi tidak memeriksa arti, ketepatan transkripsi atau waktu. Bila ragu, tandai untuk diperiksa dan jangan tampilkan sorotan yang belum jelas.
4. Pertahankan warna tinta asli, tanpa penajaman, penghitaman, binarisasi atau rekonstruksi AI. Gunakan satu kali resize Lanczos ke lebar tayang. Pada rentang intensitas rendah, bandingkan `candidate.png` dengan `original.png`. Kandidat memakai penguatan ringan maksimal 1,12×. Untuk memilihnya setelah pemeriksaan, beri `"useCandidate": true` dan ulangi di folder baru. Jika area gelap meningkat lebih dari 12%, alat mempertahankan versi asli. Angka ini hanya peringatan teknis. Jika titik, harakat atau bentuk huruf berubah, kembali ke versi asli.
5. Periksa `preview.png` pada ukuran penuh dan `phone.png` pada skala 360 piksel layar. Bandingkan karakter pertama dan terakhir, titik di atas/bawah, harakat serta kelanjutan kalimat pada sumber. Perbaiki rentang dan ulangi jika terpotong. Sembunyikan nomor halaman pada scan dan label tampilan. Simpan identitas edisi dan nomor dalam catatan produksi. Jika berbeda dari suara, laporkan dan pertahankan audio.
6. Untuk adegan baru, pakai `scan.png` yang bersih sebagai `kitabScan.src` setelah ditempatkan di folder aset yang sesuai. Salin `report.json.highlights` ke `kitabScan.highlights`. Jangan gunakan gambar pratinjau sebagai lapisan video. Jangan memotong ulang setelah menghitung koordinat. Pemeriksaan visual tetap diperlukan meskipun daftar peringatan kosong.

## 3. Animasi Cover Kitab → Mengecil ke Atas → Transisi Keluar *Ibarot*
Saat narator menyebut kitab rujukan (mis. *Fath al-Bari* atau *Syarah Shahih Muslim*) dan foto sampul kitab tersedia:
1. **Fase Masuk (`0–14 frame`)**: Sampul kitab muncul tegas di tengah layar (`scale: 0.82 → 1.0`, bingkai emas `#D4B475`, bayangan dalam).
2. **Fase Mengecil ke Atas (`38–62 frame`)**: Sampul kitab **mengecil dan bergeser ke atas** (`scale: 1.0 → 0.34`, `translateY: 0 → -360px` atau `-395px` jika ada kartu kutipan Arab di bawahnya) menggunakan `Easing.inOut(Easing.cubic)`.
3. **Fase Keluar *Ibarot* (`48–68 frame`)**: Kartu scan *ibarot* (dan kartu kutipan Arab jika ada) meluncur muncul tepat di bawah sampul (`opacity: 0 → 1`, `translateY: 44 → 0`, `scale: 0.92 → 1.0`).

Untuk seri Mukjizat, tempatkan sampul kecil menggantung di kiri atas bingkai ganda. Sisakan ruang agar tidak menutupi baris pertama. Tempatkan terjemahan ringkas dalam kapsul di tepi bawah, di luar area tinta. Jika bergerak, gerakkan scan dan lapisan stabilo dalam satu wadah. Jaga tulisan tetap diam saat dibaca.

## 4. Efek Stabilo Kuning Kanan-ke-Kiri (`RTL`)
- Bungkus `<Img>` *ibarot* dalam `<div style={{ position: "relative", width: "100%", overflow: "hidden", backgroundColor: "#FFFFFF" }}>`.
- Tambahkan layer highlight per baris/frasa target dengan posisi persentase (`top`, `height`, `left`, `width`):
  - Warna stabilo: `#FFDC36`
  - Blend mode: `mixBlendMode: "multiply"`
  - Arah sapuan **kanan ke kiri** mengikuti bacaan Arab:
    ```tsx
    left: `${hl.left + hl.width * (1 - sweep)}%`,
    width: `${hl.width * sweep}%`,
    ```
  - Atur `delaySec` agar stabilo menyapu **setelah** sampul kitab selesai mengecil ke atas dan kartu *ibarot* terbuka (umumnya mulai `~2.3s` dari awal adegan).

## 5. Tipografi, Subtitle & Komponen Wajib
- **Font Arab**: `@remotion/google-fonts/Amiri` (`400`, `700`), wajib `direction: "rtl"`, `unicodeBidi: "isolate"`, `lineHeight: 1.85`.
- **Font Indonesia**: `@remotion/google-fonts/Inter` + serif editorial (`Georgia, "Times New Roman", serif`).
- **Palet kertas krem editorial**: latar `#F5EFE6`, tinta `#1E1E1E`, aksen terracotta `#B85D43`, sekunder slate blue `#4A5D6E`.
- **Subtitle**: Gunakan komponen `<Subtitle />` di zona aman bawah, selaras dengan transkrip audio.
- **Progress bar**: Garis tipis `height: 8` warna `#B85D43` di tepi atas.
- **Watermark wajib**: `<WatermarkOverlay tone="light-bg" opacity={0.35} />` di layer paling atas `<AbsoluteFill>`.

## 6. Alur Audio, Validasi & Render
1. Dengarkan/transkripsi audio asli (jangan hapus atau ubah file audio asli; salin ke nama bersih bila perlu).
2. Hitung durasi otomatis di `src/Root.tsx` menggunakan `calculateMetadata` + `getWavDurationInSeconds`.
3. Pisahkan file komposisi baru (jangan menimpa atau menghapus komposisi/workflow lama).
4. Jalankan `npx tsc --noEmit` dan pastikan **0 error**.
5. Tinjau frame awal, pertengahan dan akhir setiap sapuan dari MP4. Pastikan sorotan tidak meluber, berhenti pada kata yang tepat dan bertahan sampai frasa selesai. Ikuti izin pengguna untuk unggah, pilihan cabang dan pemicu render.

# Sariyah Nahlah

Animasi 3D vertikal berjudul *Sariyah Nakhlah* dengan [narasi asli](../../../public/audio/sariyah%20nahlah.wav). Kamera membuka cerita dari atas. Tiga pesan muncul bertahap mulai bagian penutup, dengan tambahan empat detik setelah narasi.

## Render dari root repositori

Gunakan Linux dengan Bash, Python 3, GNU g++ (C++17), FFmpeg dan FFprobe, libx264, libass, serta font Inter Bold dan Lora Bold. Sediakan sekitar 2 GB ruang kerja.

```bash
cd src/videos/SariyahNahlah
bash render
bash finish
```

Hasilnya `Sariyah-Nakhlah.mp4` dengan resolusi 1080 × 1920, 30 fps (smooth stylized 3D dengan 2×2 SSAA, displacement, bump mapping, alpha-cut foliage, dan instancing) dan durasi 157,4 detik. Mesin 3D C++ ini berjalan mandiri tanpa Remotion. Skrip render membagi 4.722 frame menjadi 48 potongan. Atur variabel `JOBS` jika jumlah proses perlu dibatasi.

## Revisi

- Ubah kamera, model dan urutan 44 adegan di `film.cpp`. Waktu perpindahan adegan ada di array `cuts` dalam fungsi `shoot`. Jalankan kembali kedua perintah render setelah mengubah kode C++.
- Untuk mengganti teks dan waktu subtitle, sunting `cue`. Untuk mengubah daftar pesan penutup, sunting `caps.py`. Jalankan `python3 caps.py` dengan Pillow dan fontconfig terpasang. Perintah ini menulis ulang `title.ass`.
- Jika hanya teks yang berubah, simpan semua potongan `partNN.mp4` lalu jalankan `bash finish` saja. Berkas video hasil render tidak disimpan di Git.

## Pratinjau 30 fps

Jalankan `bash preview` untuk membuat `Sariyah-Nakhlah-R4.mp4`. Untuk mengganti sumber narasi dan nama hasil, gunakan `JOBS=4 bash preview input.mp4 uji.mp4`. Gunakan audio narasi tanpa efek mulai dari awal cerita. Hanya trek audio pertama yang dibaca.

Montase 300 frame pada 1080 × 1920 memakai adegan pembukaan surat, ajakan Abdullah, dan serangan. Batas cuplikan di `preview` memakai nomor frame awal inklusif dan akhir eksklusif. Teks dan efek suara mengikuti waktu film asli. Hanya montase yang memotong kalimat terakhir agar dimulai dari kata “Mereka”.

Gerak mulut dan kain dibuat secara prosedural. Uji kontak kaki, arah pandang, pelepasan segel, dan jatuhnya tongkat saat mengubah kamera. Suara angin, kain, kertas, langkah, unta dan busur berasal dari efek suara sintetis dalam `desert.flac` dan `bow.flac`. Sunting waktu dan volume di `foley.py`. Jalankan ulang `bash finish` untuk memperbarui audio jika potongan video sudah tersedia.

## Uji detail 30 fps

Jalankan `bash review` untuk menghasilkan `Sariyah-Nakhlah-Detail.mp4` tanpa narasi. Lima pengambilan gambar masing-masing dua detik memperlihatkan wajah dua tokoh, langkah dari samping, lalu Makkah dan Madinah dengan kamera dan matahari yang sama. Tata kota adalah interpretasi artistik. Mode ini hanya untuk pemeriksaan model. Urutan film dan narasi asli tetap di `bash render` dan `bash finish`.

Dalam `film.cpp`, lokasi 1 adalah Madinah dan lokasi 4 adalah Makkah. Pada mode cerita, periksa juga adegan 3, 5, 15, 36, dan 40 saat memperbarui model.

# Sariyah Nahlah

Animasi 3D vertikal berjudul *Sariyah Nakhlah* dengan [narasi asli](../../../public/audio/sariyah%20nahlah.wav). Kamera membuka cerita dari atas. Tiga pesan muncul bertahap mulai bagian penutup, dengan tambahan empat detik setelah narasi.

## Render dari root repositori

Gunakan Linux dengan Bash, GNU g++ (C++17), FFmpeg dan FFprobe, libx264, libass, serta font Inter Bold dan Lora Bold. Sediakan sekitar 2 GB ruang kerja.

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

## Pratinjau gerakan 10 detik

Dari direktori ini, jalankan `bash preview`. Untuk memilih berkas audio atau video lokal dan nama hasil, gunakan `JOBS=4 bash preview input.mp4 uji.mp4`. Skrip hanya mengambil trek audio pertama dari input. Video berasal dari mesin C++ dan subtitle berasal dari `title.ass`. Hasil standar bernama `Sariyah-Nakhlah-10s.mp4`.

Pratinjau menghasilkan 600 frame pada 60 fps. Setiap frame memakai SSAA 2×2 dan dua sampel waktu pada ±1/8 frame (shutter 180°). Kedua sampel dibatasi pada adegan yang sama. Perintah `render` dan `finish` tetap memakai 30 fps tanpa blur temporal. Argumen opsional setelah fps pada program `film` mengaktifkan blur jika bernilai 1.

Gerak rombongan memakai panjang langkah per tokoh. Selama telapak menapak, perpindahan telapak mengimbangi perpindahan tubuh. Saat kaki terangkat, kurva kubik menyambung kecepatan saat lepas dan mendarat. Panggul, bahu, kepala, jubah, dan selendang mengikuti fase yang berbeda. Debu muncul dari posisi tumit saat menapak. Uji batas pergantian kamera pada frame 254/255 dan 496/497 di pratinjau.

## Uji detail 30 fps

Jalankan `bash review` untuk menghasilkan `Sariyah-Nakhlah-Detail.mp4` tanpa narasi. Lima pengambilan gambar masing-masing dua detik memperlihatkan wajah dua tokoh, langkah dari samping, lalu Makkah dan Madinah dengan kamera dan matahari yang sama. Tata kota adalah interpretasi artistik. Mode ini hanya untuk pemeriksaan model. Urutan film dan narasi asli tetap di `bash render` dan `bash finish`.

Dalam `film.cpp`, lokasi 1 adalah Madinah dan lokasi 4 adalah Makkah. Pada mode cerita, periksa juga adegan 3, 5, 15, 36, dan 40 saat memperbarui model.

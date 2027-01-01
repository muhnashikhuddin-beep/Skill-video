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

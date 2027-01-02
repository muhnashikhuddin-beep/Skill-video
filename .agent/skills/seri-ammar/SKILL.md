---
name: seri-ammar
description: Gunakan untuk membuat atau merevisi seri video vertikal Ammar bin Yasir (Amar bin Yasir), termasuk lanjutan episode, ilustrasi seri Bilal, subtitle besar, teks Arab satu baris dan kartu Bersambung.
---

# Seri Ammar bin Yasir

## Standar animasi Ammar R15 untuk Part 6, Part 7 dan lanjutan

- Render vertikal 1080 × 1920 pada 30 fps. Pertahankan rekaman, urutan narasi, teks Arab, terjemahan dan rujukan. Gunakan animasi 3D sepanjang video, termasuk selama kutipan dan penutup. Hilangkan tasyjir dan kartu statis. Letakkan kutipan dan rujukan di atas adegan bergerak tanpa menutup wajah. Aturan ini mendahului petunjuk kartu dan ilustrasi lama di bawah.
- Gunakan satu monogram MN asli melalui `src/components/AmmarWatermark.tsx`. Titik tengahnya tepat di tengah layar, lebar sepertiga kanvas (360 px di 1080 px), tinggi proporsional, transparansi 90% (opacity 0.10). Tanpa nama akun, tanpa logo sudut. Terapkan sekali di lapisan layar setelah gerakan kamera. Jika merakit lewat FFmpeg, gunakan PNG transparan asli, skala 360:-1 pada Full HD, colorchannelmixer=aa=0.10 dan overlay=(W-w)/2:(H-h)/2. Mulai dari gambar bersih agar logo tidak bertumpuk.
- Saat tangan di dada, arahkan telapak ke kain. Bedakan empat jari beruas dengan panjang bervariasi dan ibu jari yang terpisah. Rilekskan tangan yang turun. Periksa pergelangan dari depan dan samping, kontak kedua tangan dengan mangkuk, genggaman tombak dan perpindahan properti. Hindari jari menembus jenggot atau pakaian.
- Jangan tampilkan tubuh, tangan atau bayangan Nabi ﷺ. Fokuskan kamera pada Ammar saat menerima pesan. Di Badar, tampilkan Umayyah sebagai tawanan tanpa senjata yang dilindungi Abdurrahman bin Auf. Hindari menetapkan pemberi pukulan terakhir tanpa rujukan.
- Cek awal, pertengahan, akhir dan kedua sisi setiap perpindahan adegan. Pastikan posisi MN tetap, audio sinkron dan penutup bergerak. Komposisi Remotion lama yang masih memakai kartu perlu disesuaikan sebelum dijadikan master 3D.

## Animasi Remotion Part 7
Arah tubuh mengikuti tujuan gerak atau lawan interaksi. Kamera menentukan apa yang terlihat. Profil penuh, wajah, bahu dan punggung semuanya sah sesuai cerita. Hindari mengunci semua pemain ke satu sudut. Ikuti RIG_SPEC.md dan remotion-sejarah-2d3d untuk shot dan rig. Gunakan subtitle per kata amber/kuning pada latar gelap dan arang/hijau pada kertas. Tanpa putih, kotak atau garis bawah. Ketentuan ini berlaku khusus subtitle Part 7, terpisah dari gaya judul dan lafaz Arab.

Ikuti versi akhir Part 1 dan Part 2. Jika pengguna meminta revisi satu bagian, pertahankan bagian lain dari versi terbaru. Gunakan aturan berikut untuk gaya seri ini.

## Narasi dan sinkronisasi

1. Dahulukan rekaman yang dipilih atau diunggah pengguna. Dengarkan awal, tengah, kutipan Arab dan kalimat terakhir. Periksa durasi dengan ffprobe. Part 1 final memakai **amar 1.wav** sepanjang 142,45 detik, dibuka dengan “Sebelum ada Perang Badar”. Versi 80,91 detik berbeda isi. Part 2 memakai **amar 2.wav** sepanjang 81,35 detik.
2. Buat timeline dari rekaman final. Gunakan waktu per kata Whisper bila tersedia. Jika tidak, dengarkan per potongan dan cocokkan dengan jeda dari FFmpeg silencedetect. Jangan meregangkan timeline rekaman lain.
3. Munculkan frasa pengantar lebih dahulu, lalu kata utama tepat saat diucapkan. Tahan frasa yang sudah diucapkan sampai kalimat berganti. Periksa nama, angka, lafaz Arab, awal dan akhir suara. Pertahankan suara asli sampai suku kata terakhir. Jangan tambahkan musik atau narasi baru tanpa permintaan.

## Ilustrasi dan kontinuitas

- Gunakan 1080 × 1920, 30 fps. Pilih gambar sesuai peristiwa dari unggahan pengguna, public/images/ammar/part1/ dan public/scenes/. Periksa isi gambar sebelum menetapkan tokoh. Gunakan gerak kamera lembut dan transisi silang sekitar 10 frame di jeda narasi.
- Saat tokoh lama kembali, gunakan aset asli. Untuk Bilal, gunakan public/images/bilal/part1/06-iman-tak-tergoyahkan.png dan 02-batu-besar-dada.png sesuai adegan. Untuk Abu Bakar gunakan 07-abu-bakar-melintas.png dari folder yang sama.
- Tambahkan ilustrasi jika adegan belum terwakili. Jadikan gambar yang sudah disetujui sebagai referensi wajah, usia, pakaian, tinta sepia dan cat air hangat. Saat narasi menyebut Rasulullah ﷺ, gunakan suasana tempat tanpa menggambar sosok beliau.
- Ikuti aturan monogram MN di atas untuk semua render baru seri Ammar.

## Subtitle besar untuk HP

Acuan berikut memakai piksel desain untuk kanvas 1080 × 1920. Di libass, mulai dengan ukuran ASS sekitar 1,26 kali ukuran desain Plus Jakarta Sans. Ukur ulang hasil render.

| Elemen | Font | Ukuran desain | Warna |
|---|---|---:|---|
| Judul pembuka | Plus Jakarta Sans ExtraBold 800 | 94 | #FFF9EC |
| Label part | Plus Jakarta Sans Bold 700 | 35 | #FDF9F0 |
| Frasa pengantar | Plus Jakarta Sans SemiBold 600 | 60 | #FDF9F0 |
| Kata utama | Plus Jakarta Sans ExtraBold 800 | 91–108 | #F7D36C |
| Rujukan | Plus Jakarta Sans Medium 500 | 32–37 | #FDF9F0 |
| Lafaz Arab | Amiri Bold 700 | sekitar 110 atau ASS 192–194 | #FFF9EC |

- Pertahankan gaya seri Bilal dengan huruf besar versi revisi Ammar. Gunakan gradasi gelap lembut dan bayangan tipis untuk kontras. Tampilkan judul sekitar 2,6 detik dan label part di kiri atas.
- Cari ruang kosong pada awal, tengah dan akhir gerakan kamera. Utamakan kiri atas (x 76) atau kanan atas (x 995, rata kanan). Pusat dua baris sekitar y 260 dan 367. Jika langit lapang gunakan tengah atas. Jika ada kepala, sorban atau objek penting, pindahkan ke bawah sekitar y 1390 dan 1497. Jaga jarak dari antarmuka Shorts. Jangan menempatkan seluruh subtitle di bawah.
- Batasi lebar sekitar 890–910 px. Pecah kalimat panjang pada jeda makna agar font tetap besar. Jangan memindahkan posisi di tengah satu frasa.
- Gunakan Amiri untuk Arab dan simbol ﷺ. Atur RTL, unicode-bidi isolate, letter-spacing 0 dan line-height 1,85–1,9. Periksa harakat, arah tanda baca dan sambungan huruf. Doa pendek tetap satu baris dengan kemunculan bertahap dari kanan. Untuk hadis panjang tampilkan satu frasa per waktu pada baris yang sama. Tampilkan terjemahan ketika dibacakan. Hindari pengulangan dengan transliterasi di bawah.
- Cocokkan redaksi dan sumber dengan suara. Contoh Part 2 menyebut Khabbab dalam riwayat Mujahid. Jangan pasangkan daftar tersebut dengan redaksi Ibnu Mas’ud yang menyebut al-Miqdad. Sampaikan kepada pengguna jika ada perbedaan atau rujukan belum dapat diverifikasi.

## Kartu penutup gaya Bilal untuk episode ilustrasi lama

Untuk episode bersambung, mulai transisi silang sekitar 0,32 detik menjelang ajakan terakhir. Biarkan suara berlanjut. Ganti ilustrasi, label part dan subtitle biasa dengan kartu kertas krem bertekstur, lipatan tipis dan monogram MN sesuai standar seri. Hindari bingkai hitam. Lihat src/components/bilal/BilalPart1EndCard.tsx sebagai acuan.

Gunakan tinta cokelat tua dan rata tengah. Berikut posisi pusat vertikal dan ukuran ASS pada hasil Part 1.

| Isi | Y | Ukuran ASS |
|---|---:|---|
| Bersambung… | 725 | 84 ExtraBold |
| Like & Subscribe untuk kelanjutan kisah Ammar bin Yasir | 821 | 44 Medium, dua baris |
| Garis pemisah selebar 224 px | 906 | tebal 2 px |
| KITAB SUMBER RUJUKAN | 965 | 33 Bold, jarak huruf 4 |
| Daftar kitab dengan judul tebal dan pengarang lebih ringan | 1037, 1103, 1169 | 39 |

Isi daftar sesuai episode. Part 1 memakai Shahih al-Bukhari no. 3660, As-Sirah an-Nabawiyyah karya Ibnu Hisyam dan Ath-Thabaqat al-Kubra karya Ibnu Sa’ad. Periksa kembali sumber setiap episode. Jika daftar panjang, sesuaikan tata letak dan waktu baca. Pertahankan kartu sekitar dua detik setelah suara selesai, lalu redupkan. Untuk episode terakhir sesuaikan ajakan dengan akhir seri.

## Pemeriksaan akhir

- Periksa pratinjau pada lebar 360 px, terutama kalimat terpanjang, kepala tokoh, harakat, sumber dan penutup. Pastikan renderer memuat bobot Plus Jakarta Sans yang benar dan Amiri Bold.
- Dengarkan awal, pergantian adegan, kutipan Arab dan akhir sambil melihat gambar. Koreksi waktu per frasa bila terlambat.
- Ekspor MP4 H.264, yuv420p, AAC, faststart. Cek resolusi dan durasi audio serta video dengan ffprobe. Jeda akhir kartu boleh membuat video lebih panjang dari narasi. Simpan revisi sebagai berkas baru.

## Produksi episode dan evaluasi

Jalankan alur berikut untuk episode baru. Saat merevisi satu detail, pertahankan keputusan lain dan periksa kembali bagian yang terpengaruh. Jalankan dari akar proyek dengan Python 3, FFmpeg dan ffprobe. Gunakan lingkungan virtual dengan pip install 'opencv-python-headless>=4.8,<5' Pillow. Tetapkan A=.agent/skills/seri-ammar/ammar.py di shell. Simpan bahan kerja per episode di luar folder sumber.

Untuk Part 1 gunakan npm run render:ammar-part1 (komposisi AmmarPart1, src/data/ammarPart1.ts, public/audio/amar-1.wav). Pastikan audio dibuka dengan kata yang benar meski durasinya cocok. AmmarBinYasirPart1 dan ammar-part1-timeline.ts adalah arsip versi pendek. Untuk episode lain buat timeline sendiri.

### Dari transkrip ke gambar

1. Bagi transkrip menurut perubahan peristiwa atau perasaan. Buat episode.json dengan waktu dalam detik sejak awal audio, tanpa celah sampai akhir suara. Sertakan jeda dalam adegan. Contoh struktur untuk klip 6 detik berikut memakai nama file contoh.

~~~json
{
  "topic": "keteguhan keluarga Yasir",
  "hook_seconds": 2.6,
  "tail": 2,
  "scenes": [
    {"start": 0, "end": 6, "text": "Mereka tetap teguh.",
     "frames": ["awal.png", "tengah.png", "akhir.png"],
     "protect": [[220, 220, 410, 550]], "sacred": false}
  ],
  "review": {"sync": false, "sources": false, "arabic": false, "mobile": false, "sound": false}
}
~~~

2. Jalankan python "$A" plan episode.json > rencana.json. Pada tahap naskah boleh hilangkan frames. Pilih pembuka paling kuat dari tiga usulan hooks. Sunting menjadi pertanyaan konkret atau potongan narasi 3–8 kata yang terjawab di episode ini. Misalnya “Siapa keluarga yang tetap teguh?” hanya jika isi mendukungnya. Mulai suara dari detik nol. Gabungkan hook dengan judul dalam 2–3 detik pertama, hindari tiga lapis tulisan. Pertahankan pembuka asli jika lebih kuat. Jangan mengarang ucapan tokoh.
3. Cocokkan dugaan mood berbasis kata dengan intonasi, jeda dan makna kalimat. Koreksi melalui mood per adegan (tenang, perjalanan, tegang, teguh, duka). Terapkan move di timeline Remotion atau FFmpeg. Saat tegang pindah dari gambaran tempat ke ekspresi pada kata pemicu. Saat duka tahan suasana setelah kalimat selesai. Untuk keteguhan gunakan gerak lambat yang mendekat. Jaga kesinambungan pandangan dan pakaian. Pergantian mengikuti cerita.
4. Tinjau review_pacing untuk adegan di bawah 1,2 atau di atas 8 detik. Gabungkan potongan yang terlalu cepat. Jika panjang dan terasa diam, ubah sudut atau sorot detail saat ada perkembangan cerita. Periksa detik 0–3, 3–10, pertengahan dan akhir di HP. Pastikan pertanyaan pembuka terjawab sebelum ajakan. Sisakan satu pertanyaan relevan untuk episode lanjut jika sesuai. Bila tersedia grafik retensi, cocokkan titik penurunan dengan waktu adegan dan uji satu perubahan per versi. Jangan menjanjikan kenaikan penonton.
5. Ambil frame bersih 9:16 setelah gerak kamera pada awal, tengah, akhir tiap adegan dan titik ekstrem. Isi frames dengan jalur relatif dari akar proyek. Jalankan plan lagi. OpenCV menandai wajah depan. Periksa manual profil, ilustrasi, sorban, tangan dan objek penting. Tambahkan ke protect sebagai [x,y,lebar,tinggi] pada kanvas 1080 × 1920. Terapkan subtitle_y sebagai tepi atas blok 270 px, x 76–980. Jika null, ubah komposisi lalu periksa lagi. Pertahankan posisi selama satu frasa. Periksa ulang blok Arab yang lebih tinggi.

### Suara dan sampul

- Gunakan sfx sebagai usulan. Bila peristiwa benar-benar terdengar masuk akal, gunakan satu efek nonmusikal milik pengguna atau hasil pembuatan baru. Untuk perjalanan gunakan langkah hanya bila tokoh berjalan. Untuk angin pilih adegan luar. Gunakan Audio di dalam Sequence pada frame kejadian, potong sesuai durasi, beri fade 150–300 ms. Mulai sekitar 20 dB di bawah narasi, turunkan lagi saat ucapan pelan. Tandai sacred true untuk doa, ayat dan hadis. Heningkan efek selama kutipan dan sumber. Hindari jeritan, dramatisasi kekerasan dan efek pada setiap transisi. Jika aset tidak ada atau diminta suara asli saja, pertahankan narasi sendiri.
- Untuk episode baru otomatis buat sampul PNG terpisah. Pilih ilustrasi paling jelas dengan ruang kosong dan MN satu kali. Coba dua judul, pilih yang terbaca pada lebar 180 px. Gunakan Plus Jakarta Sans ExtraBold lokal dan koordinat yang sudah diperiksa untuk seluruh tinggi judul. Contoh perintah berikut menghasilkan sampul vertikal.

~~~sh
python "$A" cover awal.png "$FONT" 'AMMAR BIN YASIR • PART 1|KELUARGA|SYUHADA' 220 sampul.png
~~~

### Pemeriksaan dengan skor

Jalankan python "$A" audit episode.json final.mp4 narasi.wav > audit.json. Lima pemeriksaan teknis masing-masing 10 poin mencakup format, durasi, akhir timeline, ketersediaan ruang subtitle dan durasi hook yang dicatat. Lima pemeriksaan manusia masing-masing 10 poin. Ubah review ke true satu per satu hanya setelah mendengar sinkronisasi, memeriksa sumber, membaca Arab atau memastikan tidak ada kutipan, menonton di HP dan mendengar keseimbangan suara. Catat waktu masalah dan alasan untuk bagian yang tidak berlaku. Perbaiki pemeriksaan gagal dan jalankan ulang. Kode keluar 1 berarti masih ada pemeriksaan yang belum lolos. Skor mengukur kelengkapan pemeriksaan. Laporkan nilai teknis dan manual terpisah, masalah tersisa serta status verifikasi sumber. Jangan mengklaim akurasi sejarah atau retensi dari skor. Jika alat tidak tersedia lakukan pemeriksaan manual dan sebutkan batasnya.

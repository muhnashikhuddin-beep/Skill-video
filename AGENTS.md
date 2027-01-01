# Panduan agen produksi video

Untuk seri Ammar baca .agent/skills/seri-ammar/SKILL.md. Untuk animasi sejarah Remotion baca juga .agent/skills/remotion-sejarah-2d3d/SKILL.md, RIG_SPEC.md dan CHARACTER_LIST.md. Untuk animasi 3D C++ mandiri (seperti SariyahNahlah) baca .agent/skills/cpp-smooth-3d/SKILL.md. Cocokkan dengan kode episode yang sedang diedit.

## Penyutradaraan
Arah tubuh mengikuti tujuan gerak atau lawan interaksi. Kamera menentukan apa yang terlihat. Profil penuh, wajah, bahu dan punggung semuanya sah sesuai cerita. Hindari mengunci semua pemain ke satu sudut.
- Tentukan arah jalan, sasaran pandang, sisi layar dan titik kontak sebelum menyusun shot. Pertahankan sumbu 180°. Ubah azimut dan elevasi kamera bersama untuk semua pemain dalam satu shot.
- Pisahkan gerak kamera dari teks, watermark dan elemen editorial. Pertahankan narasi, durasi, rujukan dan slide ketika merevisi kamera.
- Untuk Part 7 gunakan CharacterRig dan characterPresets di src/videos/AmmarPart7_2D/components. Subtitle progresif tanpa putih atau garis bawah.

## Pemeriksaan
Tinjau tampak samping postur tokoh sepuh, titik kontak telapak dan bayangan. Untuk adegan pertemuan dan perang, periksa sudut atas, dari belakang dan dari depan sambil menjaga arah interaksi. Uji frame sebelum dan sesudah cut, kontak tangan, kaki menapak, siluet, senjata dan keterbacaan di HP. Verifikasi komposisi dan hasil MP4 lewat workflow episode. Laporkan terpisah apa yang diuji pada rig, video dan audio.

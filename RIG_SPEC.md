# RIG_SPEC: Sistem Rigging & Animasi Universal Karakter (Pose dan Kamera)

Instruksi untuk Agent:
1. Periksa apakah komponen karakter di proyek Remotion ini memakai **2D SVG/Canvas** atau **3D Three.js (`@remotion/three`)**.
2. Refactor seluruh karakter balok/kotak menjadi **1 komponen rig universal (`CharacterRig.tsx`)** dan **1 file profil karakter (`characterPresets.ts`)** sesuai spesifikasi di bawah ini.
3. Arah tubuh mengikuti tujuan gerak atau lawan interaksi. Kamera menentukan apa yang terlihat. Profil penuh, wajah, bahu dan punggung semuanya sah sesuai cerita. Hindari mengunci semua pemain ke satu sudut.
4. JANGAN mengubah audio narasi, timing, subtitle, badge utama, maupun slide editorial (04/07–07/07) yang sudah rapi.
5. Ganti SEMUA karakter manusia di setiap adegan (tokoh utama, tokoh perempuan, penyodor mangkuk, hingga prajurit) agar memakai `CharacterRig.tsx`—tidak boleh ada karakter kotak lama yang tersisa.

---

## 1. Arah tubuh dan kamera

Arah tubuh mengikuti tujuan gerak atau lawan interaksi. Kamera menentukan apa yang terlihat. Profil penuh, wajah, bahu dan punggung semuanya sah sesuai cerita. Hindari mengunci semua pemain ke satu sudut.

- Part 7 memakai headingDeg dalam derajat dunia (+90 ke kanan dan −90 ke kiri). Berikan satu camera berisi azimuth dan elevation untuk semua rig pada shot. Sudut relatif = headingDeg − camera.azimuth. Nilai facing hanya untuk kompatibilitas.
- Tetapkan arah tubuh saat kamera berganti. Atur posisi layar dan kedalaman sesuai perspektif setiap shot. Pertahankan kiri dan kanan antar-cut. Jangan mengandalkan zoom untuk mengubah sudut.
- Scene 01 ikuti perjalanan lalu potong ke serong rendah. Scene 02 mendekat ke tangan. Scene 03 mulai dari atas, pindah ke belakang Ammar menghadap pembawa, detail tangan, lalu balik ke belakang pembawa menghadap Ammar. Scene 06 mulai dari atas, potong dari belakang Ammar menuju lawan, lalu tampilkan Ammar dari depan melewati bahu lawan.
- Pijakan memakai target per telapak dan dua ruas kaki. Saat menapak, dasar sandal dan bayangan bersentuhan pada Y=0. Saat berjalan selalu ada minimal satu kaki penopang. Kunci kedua kaki saat berhenti. Untuk Ammar sepuh gunakan kemiringan tulang belakang 24° dan kompensasi leher agar mata tetap mengarah ke lawan.
- Periksa perpindahan mangkuk pada frame lokal 125 dan 126. Hanya satu mangkuk terlihat, kedua pasang tangan bertemu dan kaki berhenti saat serah terima.

### Tangan, bayangan dan lanskap
- Gambar empat jari beruas dan satu ibu jari pada masing-masing tangan. Bedakan pose bebas, menggenggam senjata dan menyangga mangkuk. Cek siluet, celah jari, dan visibilitas bibir mangkuk pada frame serah terima.
- Gabungkan bayangan kontak yang mengikuti kaki dengan bayangan tubuh dan properti pada tanah. Proyeksikan sendi memakai azimut dan elevasi kamera shot aktif.
- Ganti sisi latar mengikuti arah pandang. Pertahankan kesinambungan lokasi dengan mengulang penanda seperti sungai dan tenda di sudut yang masuk akal. Buat rumput dari bilah meruncing berlapis, disertai bayangan akar dan gerakan angin.

## 2. Perbanyak Titik & Haluskan Bentuk (Anti Kotak / Anti Kaku)

### Jika proyek memakai 2D SVG / Canvas:
- DILARANG memakai `<rect>` atau `<polygon>` bersudut tajam untuk tubuh, lengan, kaki, sorban, kerudung, jubah, atau selendang.
- Gunakan **kurva Bezier halus (`<path d="M... C... Q...">`)** dengan minimal **8–12 titik kontrol** pada kain, jubah, abaya, selendang, dan kerudung.
- Bentuk anggota tubuh wajib **meruncing (tapered)**: bahu lebih lebar dari pinggang, paha mengecil ke lutut, betis meruncing ke pergelangan kaki.
- Beri sambungan bulat (`<circle>` / `strokeLinecap="round"` / `strokeLinejoin="round"`) di setiap pivot sendi (bahu, siku, pergelangan, panggul, lutut, tumit) agar tidak terlihat patah saat ditekuk.
- Gunakan **z-index / urutan layer yang benar untuk tampak depan**:
  1. Lapisan paling belakang: Selendang bagian belakang / juntai khimar belakang / jubah belakang
  2. Lapisan tengah: Kaki belakang → Panggul & Jubah utama → Dada & Bahu → Leher & Kepala
  3. Lapisan depan: Jenggot / Khimar depan → Lengan bawah & Tangan → Properti (tombak, pedang, mangkuk susu)
- Gunakan gradasi lembut (`<linearGradient>` / `<radialGradient>`) pada wajah, hidung, pipi, dan lipatan kain agar tampak depan tetap berdimensi (tidak gepeng).

### Jika proyek memakai 3D Three.js (`@remotion/three`):
- Wajib matikan shading kotak: set **`flatShading: false`** pada seluruh material tubuh, pakaian, dan kain.
- Tentukan posisi kamera dari tujuan shot dan sumbu interaksi.
- Naikkan jumlah segmen geometri agar siluet organik:
  - Lengan & kaki: gunakan **`CapsuleGeometry(radius, length, 8, 24)`** atau silinder meruncing dengan `radialSegments: 24`.
  - Titik sendi (bahu, siku, lutut, tumit): pasang **`SphereGeometry(r, 16, 16)`** pada tiap pivot.
  - Badan, jubah, abaya, lilitan sorban, & kepala kerudung: gunakan **`LatheGeometry`** (minimal 24 segmen) dengan profil kurva halus, bukan `BoxGeometry`.
  - Selendang, ujung sorban, & juntai khimar/kerudung: gunakan **`TubeGeometry` / cloth strip berbasis `CatmullRomCurve3`** dengan **6–8 titik kontrol** yang dihitung ulang tiap frame.

---

## 3. Arsitektur Universal (`CharacterRig.tsx` + `characterPresets.ts`)

Pisahkan sistem gerak (1 file `CharacterRig.tsx`) dari tampilan fisik (`characterPresets.ts`) memakai tipe konfigurasi berikut:

```ts
export type CharacterConfig = {
  id: string;
  gender: 'male' | 'female';
  ageGroup: 'young' | 'adult' | 'elderly';
  scale: number;                   // 1.0 pria dewasa, 0.91 perempuan dewasa, 0.72 anak
  shoulderScale: number;           // 1.0 pria, 0.84 perempuan
  spinePitch: number;              // 0–3° tegap, 24° Ammar sepuh
  strideStrength: number;          // 1.0 pria muda, 0.65 pria sepuh, 0.55 perempuan dewasa, 0.42 perempuan sepuh
  skinTone: string;
  headwear: 'turban' | 'turban_tail' | 'khimar_long' | 'khimar_layered' | 'helmet' | 'none';
  headwearColor: string;
  faceVeil?: boolean;              // opsional cadar/niqab halus untuk karakter perempuan
  beardStyle: 'none' | 'short_black' | 'full_black' | 'full_white' | 'long_white';
  outfit: 'daily_robe' | 'armor_chainmail' | 'soldier_light' | 'abaya_flowing' | 'abaya_layered';
  robeColor: string;
  shawlColor?: string;             // jika diisi, otomatis render selendang 6 segmen berantai
  sleeveStyle: 'standard' | 'armored' | 'wide_drape';
  defaultProp?: 'none' | 'staff' | 'spear' | 'sword' | 'shield' | 'bowl';
};

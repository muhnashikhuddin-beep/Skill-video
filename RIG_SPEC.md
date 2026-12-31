# RIG_SPEC: Sistem Rigging & Animasi Universal Karakter (Prioritas Hadap Depan)

Instruksi untuk Agent:
1. Periksa apakah komponen karakter di proyek Remotion ini memakai **2D SVG/Canvas** atau **3D Three.js (`@remotion/three`)**.
2. Refactor seluruh karakter balok/kotak menjadi **1 komponen rig universal (`CharacterRig.tsx`)** dan **1 file profil karakter (`characterPresets.ts`)** sesuai spesifikasi di bawah ini.
3. **PRIORITAS SUDUT KAMERA:** Tampilkan karakter **sesering mungkin menghadap depan (`front` atau `front_three_quarter`)** ke arah penonton. Hindari pose menyamping penuh 90° (`side_left` / `side_right`).
4. JANGAN mengubah audio narasi, timing, subtitle, badge utama, maupun slide editorial (04/07–07/07) yang sudah rapi.
5. Ganti SEMUA karakter manusia di setiap adegan (tokoh utama, tokoh perempuan, penyodor mangkuk, hingga prajurit) agar memakai `CharacterRig.tsx`—tidak boleh ada karakter kotak lama yang tersisa.

---

## 1. Aturan Arah Hadap & Komposisi Kamera (Wajib Hadap Depan)

- **Default wajib `facing: 'front'` (0° menghadap kamera) atau `'front_three_quarter'` (±15°–25° serong ke kamera):**
  - Minimal **80–90% durasi adegan karakter** harus menghadap ke penonton agar ekspresi wajah, jenggot/khimar, baju zirah, dan wibawa tokoh terbaca jelas.
  - DILARANG menggunakan profil samping penuh (`side_left` / `side_right` 90°) sebagai pose standar berjalan, berdiri, atau berbicara.
- **Adegan Interaksi 2 Tokoh (misal menyodorkan mangkuk susu di Scene 03/07):**
  - Jangan dibuat saling berhadapan 90° menyamping.
  - Gunakan komposisi **Open Two-Shot (`front_three_quarter`)**: tokoh utama (`ammar_elderly`) tetap menghadap **front / serong ±15° ke kamera**, sementara tokoh pendamping (`companion_bowl`) berada sedikit di samping-depan (serong ±30° atau *over-the-shoulder* tepi layar) sehingga wajah Ammar tetap tampak penuh ke penonton saat tersenyum menerima mangkuk.
- **Adegan Berjalan & Maju Perang:**
  - Arahkan karakter berjalan **maju ke arah kamera** (`front` dengan efek mendekat perlahan) atau **diagonal menuju depan-kiri/depan-kanan** (`front_three_quarter`), bukan berjalan mendatar dari kiri ke kanan layar seperti game 2D lama.

---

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
- Posisikan kamera default di depan karakter (`+Z` menghadap wajah) dengan rotasi tubuh `rotation.y` antara `-0.35 rad` sampai `+0.35 rad` (±20°).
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
  spinePitch: number;              // 0–3° tegap, 8–12° postur sepuh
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

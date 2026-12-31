# RIG_SPEC: Refactor Karakter Ammar bin Yasir (>90 Tahun) — Smooth & Gerak Alami

Instruksi untuk Agent:
1. Periksa dulu apakah komponen karakter di proyek ini memakai **2D SVG/Canvas** atau **3D Three.js (`@remotion/three`)**.
2. Refactor komponen karakter menjadi 1 komponen reusable (`AmmarRig.tsx`) sesuai aturan di bawah ini, TANPA mengubah audio, subtitle, timing, atau slide 04/07–07/07.
3. Gunakan foto referensi Ammar sepuh sebagai acuan warna, jenggot putih, dan proporsi (JANGAN buat ulang jadi kotak kaku).

---

## 1. Perbanyak Titik & Haluskan Bentuk (Anti Kotak)

### Jika proyek memakai 2D SVG / Canvas:
- Ganti semua `<rect>` dan `<polygon>` bersudut tajam pada tubuh, jubah, selendang, dan sorban menjadi **kurva Bezier halus (`<path d="M... C... Q...">`)** dengan minimal **8–12 titik kontrol** per kain/bagian tubuh.
- Bentuk anggota tubuh harus **meruncing (tapered)**, bukan tabung rata: bahu lebih lebar dari pinggang, paha mengecil ke lutut, betis meruncing ke mata kaki.
- Tambahkan titik sambungan bulat (`<circle>` / `strokeLinecap="round"` / `strokeLinejoin="round"`) di setiap sendi (bahu, siku, pergelangan, panggul, lutut, tumit) agar tidak terlihat patah saat ditekuk.
- Gunakan `<linearGradient>` / `<radialGradient>` halus untuk bayangan lipatan kain, jangan bidang potong datar yang kaku.

### Jika proyek memakai 3D Three.js (`@remotion/three`):
- Matikan `flatShading` (set **`flatShading: false`**) pada semua material tubuh, jubah, sorban, dan kain.
- Naikkan resolusi segmen geometri agar tidak bersudut:
  - Lengan & kaki: gunakan **`CapsuleGeometry(radius, length, 8, 24)`** atau `CylinderGeometry` meruncing dengan `radialSegments: 24`.
  - Sendi bahu, siku, lutut, tumit: tambahkan **`SphereGeometry(r, 16, 16)`** di setiap pivot agar tekukan mulus.
  - Jubah, badan, & lilitan sorban: gunakan **`LatheGeometry`** (minimal 24 segmen) dengan kurva organik, bukan `BoxGeometry` atau prisma 6 sisi.
  - Selendang & ujung sorban: gunakan **`TubeGeometry` / mesh berbasis `CatmullRomCurve3`** dengan **6–8 titik kontrol** yang posisinya diperbarui tiap frame.

---

## 2. Perbaikan Visual Khusus Karakter Ammar (>90 Tahun)
- **Usia & Wajah:** Jenggot, kumis, dan rambut pelipis wajib **putih keabu-abuan** (bukan hitam/cokelat tua).
- **Postur Sepuh:** Dada/punggung atas sedikit condong ke depan (`+8°` sampai `+12°`), bukan tegak kaku seperti prajurit muda.
- **Detail Pakaian:** Sorban berlapis lembut, jubah bawah tidak kaku seperti tabung (ujung bawah melengkung mengikuti ayunan lutut), selendang mengalir dari bahu.

---

## 3. Hierarki Sendi Wajib Bersarang (Parent → Child)
Setiap bagian wajib memakai `<g transform="translate(x,y) rotate(deg)">` (SVG) atau `<group position={[x,y,z]} rotation={[rx,ry,rz]}>` (Three.js) dengan **pivot tepat di pangkal sendi**, BUKAN di tengah objek:

1. **Pelvis / Root (Panggul)** — pusat gerak naik-turun (`bobY`) & rotasi pinggul (`pelvisYaw: ±5°`)
   - **Spine_Lower (Pinggang)** → **Spine_Upper (Dada)** — gerak napas halus (`scaleY` / pitch `±1.5°`)
     - **Neck (Leher)** → **Head (Kepala)** — anggukan & menoleh halus
       - **Turban_Tail_1 → 2 → 3 → 4 (Ujung Sorban, 4 segmen berantai)**
       - **Beard (Jenggot Putih)** — ikut gerak kepala
     - **Shoulder_L & Shoulder_R (Bahu)** — ikut terangkat saat lengan naik (`±6°`)
       - **UpperArm_L & R (Lengan Atas)**
         - **Forearm_L & R (Siku / Lengan Bawah)** — menekuk alami `10°–95°`
           - **Wrist_L & R (Pergelangan)** → **Hand (Tangan)**
             - **PropSocket (Tombak / Pedang / Mangkuk Susu)** — menempel otomatis ke tulang tangan
     - **Shawl_1 → 2 → 3 → 4 → 5 → 6 (Selendang, 6 segmen berantai)**
   - **Thigh_L & Thigh_R (Paha)** — ayunan langkah `±22°` (langkah pendek tenang untuk usia >90 thn)
     - **Shin_L & Shin_R (Lutut / Betis)** — menekuk saat diangkat (`+35°`) dan sedikit menekuk saat menahan beban (`+8°`)
       - **Ankle_Heel_L & R (Pergelangan & Tumit)** — animasi **heel-strike → flat → heel-lift**
         - **Toes_Sandal_L & R (Ujung Jari Kaki / Sandal)** — menekuk saat tumit terangkat (push-off)
   - **Robe_Hem (Ujung Bawah Jubah, 5+ titik kontrol)** — melebar/melengkung otomatis mengikuti posisi `Thigh_L` dan `Thigh_R`

---

## 4. Rumus Gerak Nyata (Frame-Based Remotion)
Wajib berbasis `useCurrentFrame()`, `interpolate()`, dan `spring()` (dilarang CSS `@keyframes`):

- **Walk Cycle (Parameter `walkPhase`):**
  - Panggul naik saat 1 kaki menumpu (passing) dan turun saat 2 kaki terbuka (contact): `pelvisY = Math.abs(Math.sin(walkPhase)) * -amp`.
  - Tumit kaki depan menyentuh tanah lebih dulu (`ankleAngle` negatif saat ayun maju, `0°` saat menapak penuh, lalu positif saat tumit terangkat mendorong).
  - Ayunan bahu & lengan berlawanan fase (`phase + Math.PI`) dengan kaki.
- **Secondary Motion (Kain & Sorban):**
  - Setiap segmen `Shawl_1..6` dan `Turban_Tail_1..4` mengikuti fungsi gelombang angin + gerak panggul dengan **phase delay 4–6 frame** per segmen agar melambai bergelombang, tidak bergerak serempak seperti papan.
- **Micro-Tremor Usia >90 Tahun (Props `handTremor`):**
  - Saat memegang tombak di Scene 1–2, tambahkan getaran halus khusus di `Wrist` dan `Forearm`: `Math.sin(frame * 0.9) * 1.4` derajat.
- **Props Kontrol `AmmarRig.tsx`:**
  - `mode: 'idle_spear' | 'walk' | 'receive_bowl' | 'battle_topdown'`
  - `walkPhase: number`
  - `handTremor: boolean`
  - `windStrength: number`
  - `facing: 'side' | 'three_quarter' | 'top'`

---

## 5. Sekalian Rapikan 2 Detail di Scene Lama
- Hapus mangkuk susu 2D yang melayang sendirian di udara pada 00:00–00:05 (munculkan mangkuk hanya saat disodorkan di Scene 03/07).
- Hapus teks label teknis di badge atas seperti `"Kamera Atas • Denturan Medan"` pada menit 01:05 agar layar terlihat bersih.

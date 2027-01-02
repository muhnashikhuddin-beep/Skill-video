---
name: remotion-sejarah-2d3d
description: Standar produksi video edukasi vertikal Remotion (1080×1920, 30 fps) bergaya kisah sejarah Islam / sahabat dengan mesin karakter 3D CPU depth-buffered (seperti Ammar Part 6 R10 & Part 7 Shiffin), latar Hijaz berlapis, karakter unik per peran (tinggi, lebar, warna, janggut, sorban/helm/keffiyeh), interaksi multi-aktor nyata (tanpa objek melayang), efek VisualFX deterministik (fractal branching, alpha masking, displacement mapping, procedural textures, soft shadows, ambient occlusion, planar reflection, flow map, volumetric light, emissive & bloom), subtitle per kata bersih tanpa kotak putih, watermark MN sesuai seri, adab tanpa penggambaran Rasulullah ﷺ & tanpa gore, serta workflow render GitHub Actions manual.
---

# Remotion Kisah Sejarah 2D/3D (Standar Part 6 R10 & Part 7)

Gunakan skill ini saat membuat, merevisi, atau merender episode video vertikal Remotion bergaya animasi sejarah Islam (khususnya lanjutan seri sahabat atau episode baru dengan kualitas setara **Ammar bin Yasir Part 6 R10** dan **Part 7 Shiffin**).

## 1. Spesifikasi Kanvas & Safe Zone
- **Resolusi:** `1080 × 1920` (9:16), **`30 fps`**.
- **Composition ID:** hanya boleh memakai huruf, angka, dan `-` (jangan pakai underscore `_`), misalnya `AmmarPart7-2D`.
- **Safe Zone (YouTube Shorts / Reels):**
  - `top: 160`, `bottom: 280`, `left: 80`, `right: 80` (`contentWidth: 920px`).
  - Header, label sudut kamera, subtitle, dan watermark **selalu dikunci di lapisan layar** (di luar transformasi zoom/pan kamera).
- **Latar Adegan:**
  - Semua adegan cerita utama wajib **full-screen (`1080×1920`)** tanpa latar kertas lucek (`bg_kertas_kosong.jpg`).
  - Latar kertas editorial krem (`Background.tsx`) **hanya** dipakai untuk adegan kutipan hadis/*tasyjir* dan `EndCard` penutup (*Bersambung…* / *Tamat*).

## 2. Audio, Transkrip & Sinkronisasi
- Pertahankan file audio asli di root repositori (jangan diubah); salin ke `public/audio/<slug>.wav`.
- Analisis durasi dan jeda hening dengan Python stdlib `wave`/`struct` (RMS window `50ms`, ambang `< 0.012`, jeda `>= 0.25s`) bila `ffprobe`/`whisper` tidak tersedia.
- Simpan `transcript.ts` dengan token per kata berbobot panjang kata + jeda tanda baca.
- Tambahkan `tail` ~`2.4–2.6 detik` setelah audio selesai untuk `EndCard`.
- Sembunyikan subtitle bawah dengan `hideBar: true` selama segmen lafaz Arab dan kartu terjemahan agar tidak ganda.

## 3. Tipografi, Arab & Watermark
- **Font:** `Georgia` / `Lora` (judul serif), `Inter` (UI & subtitle), `Amiri` (teks Arab & simbol `ﷺ`).
- **Aturan Arab:** `direction: "rtl"`, `unicodeBidi: "isolate"`, `letterSpacing: 0`, `lineHeight: 1.9`. Selalu bungkus simbol `ﷺ` dengan font `Amiri` (`fontSize: 1.2–1.32em`).
- **Subtitle Per Kata Bersih (Tanpa Kotak Putih):**
  - Tanpa background putih/kartu, tanpa kata mendatang yang transparan.
  - Hanya kata yang sudah & sedang diucapkan yang tampil (solid 100%).
  - Di latar gelap/senja/malam: teks `#F4C477`, kata aktif `#FFE963` tanpa garis bawah, `textShadow: "0 2px 10px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.92)"`.
  - Di latar kertas terang (hadis): teks `#1E1D1B`, kata aktif `#2C5E4F`, tanpa shadow dan tanpa garis bawah.
  - Beri margin kanan ekstra (`right: SAFE_ZONE.right + 230`) agar tidak menabrak watermark.
- **Watermark Ammar** mengikuti seri-ammar/SKILL.md. Gunakan satu MN di tengah, lebar ⅓ layar, transparansi 90% tanpa nama akun.
- **Watermark seri lain:** Monogram `MN` (`watermark-mn-light.png` untuk adegan gelap, `watermark-mn-dark.png` untuk kertas terang) + tulisan **`@nashih.muh`** di sampingnya, pojok kanan bawah di atas safe zone bawah.

## 4. Mesin Karakter 3D CPU Depth-Buffered (`CharacterRig` / Part 6 R10)
Acuan kode di repo:
- `src/videos/AmmarPart6_2D/scenes/Scene06Bilal.tsx`
- `src/videos/AmmarPart7_2D/components/CharacterRig.tsx`
- `src/videos/AmmarPart6_2D/scenes/Hejaz.tsx`

### Aturan Wajib Karakter & Interaksi
1. **Deterministik penuh:** semua gerak, kedip mata, riak, dan debu dihitung murni dari `frame` (tanpa `Math.random()`).
2. Periksa jari tangan pada pose santai, memegang senjata dan menyangga benda. Periksa arah bayangan tubuh, tangan dan properti sesuai kamera. **Pijakan & bayangan:** kaki/sandal kulit beveled menapak rata pada bidang lantai `Y=0` dengan *soft contact shadow* bertumpuk.
3. Gunakan preset karakter sesuai usia dan periode di CHARACTER_LIST.md.
4. **Setiap tokoh pendukung & lawan WAJIB berbeda secara visual:**
   - Bedakan `heightScale` (mis. `0.90–1.07`), `widthScale` (`0.94–1.10`), warna kulit, jubah, trim, gaya janggut (`short` / `full` / `long` / `grey`), `hasLongTail` (ekor selendang panjang vs selempang dada), serta **3 model penutup kepala berbeda**:
     - `turban` (sorban berlapis),
     - `helmet` (helm besi runcing + ikat kain warna di dahi),
     - `keffiyeh` (kain kepala menjuntai di belakang tengkuk + tali *igal*).
5. **Tidak boleh ada interaksi tanpa lawan/objek melayang:**
   - Saat narasi menyebut meminta/diberi sesuatu (mis. susu), tampilkan **karakter pembawa 3D** yang berjalan masuk, memegang **objek 3D** (mangkuk kayu berisi susu) di tangannya, dan menyerahkannya langsung ke tangan tokoh utama.
   - Saat narasi perang/pertempuran, tampilkan **barisan pasukan lawan 3D** yang lengkap (tombak, pedang, perisai bundar, pembawa panji) plus pengiring di belakang tokoh utama.
   - Periksa jarak horizontal ujung tombak/pedang agar tepat bertemu di titik benturan (tidak menembus punggung karakter).
6. Arah tubuh mengikuti tujuan gerak atau lawan interaksi. Kamera menentukan apa yang terlihat. Profil penuh, wajah, bahu dan punggung semuanya sah sesuai cerita. Hindari mengunci semua pemain ke satu sudut. Pisahkan headingDeg dari camera.azimuth dan camera.elevation sesuai RIG_SPEC.md. Pertahankan sumbu 180° dan posisi kontak. Periksa potongan dari sudut tinggi ke rendah dan dari dua tokoh ke detail tangan.
7. **Latar sesuai sudut kamera.** Part 7 memakai ShiffinLandscape.tsx. Bedakan jalur tenda, tebing, tepian sungai dan kubu pasukan. Ganti latar ketika sudut berbalik. Gunakan beberapa lapis bilah rumput melengkung dan bergerak, dengan pangkal berbayang.

## 5. Modul Efek Visual (`VisualFX.tsx`)
Acuan kode di repo: `src/videos/AmmarPart7_2D/components/VisualFX.tsx`

Sertakan efek-efek berikut pada adegan sinematik full-screen (tetap deterministik dan ramah CPU runner):
1. **Fractal Branching (`FractalBranchTree`):** pohon akasia/tamariska gurun bercabang rekursif dengan ayunan angin per kedalaman cabang + *ambient occlusion* elips gelap di pangkal akar.
2. **Alpha Masking:** SVG `<mask>` dengan gradien linear untuk *shoreline fade* tepi air dan pemudaran atas–bawah pada berkas sinar volumetrik (juga untuk bentuk bulan sabit tajam).
3. **Displacement Mapping:** `<filter>` dengan `<feTurbulence type="fractalNoise">` + `<feDisplacementMap>` untuk riak organik pada permukaan air sungai/genangan.
4. **Procedural Textures (`ProceduralGrainOverlay`):** *fractal noise* grayscale tipis (`mixBlendMode: "overlay"`, opacity `0.04–0.055`) di atas seluruh adegan sinematik.
5. **Soft Shadows & Ambient Occlusion:** bayangan kontak lembut ganda di bawah sandal karakter 3D dan pangkal pohon/properti.
6. **Planar Reflection (`EuphratesReflectionBand`):** pantulan terbalik bukit, cahaya utama (matahari/bulan), dan bintang/lentera di permukaan air Sungai Eufrat dengan *Fresnel gradient*.
7. **Flow Map (`FlowWindWisps` + riak sungai):** medan vektor gelombang ganda (`flowVector(u, v, t)`) untuk menggerakkan partikel debu cahaya, helai angin, dan riak horizontal sungai.
8. **Volumetric Light (`VolumetricLightShafts`):** berkas *god rays* diagonal (`mixBlendMode: "screen"`) dengan denyut lembut sesuai mood (`sunset`, `amber`, `moonlight`).
9. **Emissive & Bloom (`EmissiveBloomOrb`):** pendaran radial berlapis (`mixBlendMode: "screen"`) di belakang objek cahaya (mangkuk susu, titik serah-terima, kilatan benturan, bintang reuni, bulan sabit).

## 6. Adab & Keamanan Konten
- **Tidak pernah menggambarkan sosok Rasulullah ﷺ** — wakili melalui sinar cahaya emas, debu yang terangkat, atau arah pandang tokoh ke luar bingkai.
- **Tanpa *gore*:** momen gugur/syahid atau pertempuran ditampilkan secara editorial dan bermartabat — kilatan cincin emas pada benturan senjata, lalu memudar ke cahaya emas atau simbol bintang/cahaya.
- **Verifikasi sumber Arab:** cocokkan lafaz berharakat dan nama kitab rujukan (mis. *Musnad Ahmad*, *Ath-Thabaqat al-Kubra*, *Shifat ash-Shafwah*, *Al-Bidayah wan-Nihayah*) dengan narasi audio.

## 7. Verifikasi & Workflow Render GitHub Actions
1. Jalankan `npx tsc --noEmit` — wajib **0 error**.
2. Render *still* verifikasi untuk adegan kunci (`--scale=0.5 --quiet`), terutama:
   - Hook pembuka,
   - Transisi zoom tangan/properti,
   - Momen serah terima (walk, offer, hold),
   - Adegan perang (*low-angle* & *overhead*),
   - Kutipan Arab & EndCard.
3. Susun *contact sheet* PNG untuk inspeksi visual sebelum push.
4. Sediakan npm script `render:<slug>` di `package.json` dan workflow **manual** `.github/workflows/render-<slug>.yml` (`on: workflow_dispatch`) dengan spesifikasi output:
   - H.264, `yuv420p`, `1080×1920`, `30 fps`, AAC `192k`, `-movflags +faststart`, diverifikasi `ffprobe`.
5. Commit & push ke `main`, lalu jalankan render via `gh workflow run render-<slug>.yml --ref main` bila diminta pengguna.

## 8. Registri Karakter (Wajib Cek Sebelum Membuat Scene)
- Sebelum membuat adegan, WAJIB baca `src/videos/AmmarPart7_2D/components/characterPresets.ts` (atau lokasi file preset saat ini).
- Jika tokoh sudah pernah dibuat, WAJIB pakai ulang preset yang ada agar wajah, usia, dan warna busana konsisten antar-episode.
- Jika tokoh belum ada, tambahkan preset baru ke `characterPresets.ts` (dilarang hardcode di file scene) dan catat ringkasannya di `CHARACTER_LIST.md` (Nama, ID preset, ciri visual, episode pertama).


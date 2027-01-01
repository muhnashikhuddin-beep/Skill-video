---
name: cpp-smooth-3d
description: Standar produksi animasi 3D vertikal C++ mandiri (seperti SariyahNahlah) bergaya Smooth Stylized 3D (1080×1920, 30 fps, 2×2 SSAA) dengan Gouraud/normal-interpolated shading, rim light, displacement mapping, per-pixel bump mapping, alpha-cut foliage, instancing mesh, subtitle ASS karaoke, dan workflow render GitHub Actions.
---

# C++ Smooth Stylized 3D (Standar Sariyah Nakhlah)

Gunakan skill ini saat membuat, merevisi, atau merender episode animasi 3D berbasis mesin C++ mandiri (`film.cpp`, tanpa Remotion), seperti `src/videos/SariyahNahlah/`.

## 1. Spesifikasi Kanvas, FPS & Anti-Aliasing
- **Resolusi:** `1080 × 1920` (9:16), **`30 fps`** (`r.t = i / 30.f` sebagai default).
- **Supersampling (2×2 SSAA):** Render internal pada `2160 × 3840` (`Frame(w, h, 2)`) lalu *box-downsample* 2×2 ke `1080 × 1920` di `finish()`.
- **Bayangan Kontak:** Gunakan filter 9-tap pada `shade[i]` di `finish()` agar tepi bayangan halus bebas *sawtooth*.

## 2. Smooth Stylized 3D Shading & Geometri
- **Hindari *low-poly flat shading*:** Gunakan interpolasi warna/normal per verteks (`triSmooth`, `shadeVert`, `faceN`, `quadN`) pada seluruh permukaan lengkung.
- **Pencahayaan Stylized:** Pertahankan palet gurun hangat, *wrap diffuse*, *Fresnel sky rim light*, *soft specular* (mata, segel lilin, kulit, sabuk), kabut jarak jauh, serta pergeseran warna senja/malam (`tw`).
- **Teselasi Halus:**
  - `man`: `lod` adaptif `14–32` sesuai jarak kamera, `ball` mendukung hingga `64` segmen, `cape` 16 segmen ber-normal halus.
  - `camel`: `lod` `14–24`, tubuh/punuk `26–28` segmen.
  - `land`: pegunungan `140 × 5` segmen, bukit kaki `24` sisi.

## 3. Displacement Mapping
- **Pegunungan & Tebing:** Terapkan `fbm2` *vertex displacement* pada profil gunung (`land()`) lalu hitung ulang normal halus dari posisi hasil *displacement*.
- **Batu Gurun:** Bangun variasi mesh batu dengan *normal-displaced ellipsoid* (`fbm2`) dan normal hasil rekomputasi.
- **Pasir Gurun (`atmosphere()`):** Kombinasikan `vnoise` bukit pasir dan riak angin prosedural pada bidang tanah.

## 4. Per-Pixel Bump Mapping (`triShader`)
Gunakan tangen-bitangen (`T, Bv`) per segitiga untuk memperturbasi normal per-piksel pada material berikut:
- `MAT_BUMP_WALL`: susunan bata lumpur & plester bangunan rumah.
- `MAT_BUMP_BARK`: serat & cincin kulit batang kurma serta kayu peti.
- `MAT_BUMP_ROCK`: lapisan strata batu pasir & bukit.
- `MAT_BUMP_CLOTH`: tenunan kain linen halus (`cosf(u*130)*0.028`) pada jubah/sorban jarak dekat (`dist < 7.5f`) dan tenda.

## 5. Alpha-Cut Foliage
- **Daun Kurma (`MAT_ALPHA_PALM`) & Semak (`MAT_ALPHA_SHRUB`):** Gunakan kartu UV dengan *alpha-cut discard* prosedural sebelum *depth write* di `triShader` untuk menghasilkan siluet pelepah bersirip dan helai rumput bergerigi yang alami.

## 6. Instancing (`Mesh` + `drawMesh`)
- Bangun template geometri lokal sekali saja di `initMeshes()` (`rockMeshes`, `shrubMeshes`, `houseMeshes`, `tentMeshes`, `crateMesh`).
- Render berulang lewat `drawMesh(mesh, pos, yaw, scale, windAmt, seed)` agar hemat komputasi trigonometri per frame dan mendukung ayunan angin deterministik (`t`).

## 7. Subtitle ASS, Render & Workflow GitHub Actions
- **Subtitle:** Kelola *cue* dan pesan penutup melalui `caps.py` + `cue` untuk menghasilkan `title.ass` (`Inter` & `Lora`, `\ko` karaoke, `@nashih.muh`).
- **Skrip Lokal:**
  - `render`: kompilasi `g++ -O3 -march=native -ffast-math -std=gnu++17 -Wno-narrowing film.cpp -o film`, bagi total frame (`durasi × 30`) ke 48 potongan paralel (`JOBS=${JOBS:-$(nproc)}`).
  - `finish`: verifikasi jumlah frame dengan `ffprobe`, mux audio WAV + `ass=title.ass`, H.264 `yuv420p`, AAC `192k`, `-movflags +faststart`.
- **GitHub Actions:** Sediakan `.github/workflows/render-<slug>.yml` (`on: workflow_dispatch`, `timeout-minutes: 45`), instal `g++ ffmpeg fontconfig fonts-inter fonts-lora python3-pil`, verifikasi `ffprobe` (1080×1920, 30 fps, H.264, AAC), dan unggah artifact MP4.

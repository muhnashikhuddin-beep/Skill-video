import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Background } from "./Background";
import { EndCard } from "./scenes/EndCard";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02Masjid } from "./scenes/Scene02Masjid";
import { Scene03Nubuat } from "./scenes/Scene03Nubuat";
import { Scene04Badar } from "./scenes/Scene04Badar";
import { Scene05Kabar } from "./scenes/Scene05Kabar";
import { Scene06Bilal } from "./scenes/Scene06Bilal";
import { Scene07Waktu } from "./scenes/Scene07Waktu";
import { Subtitle } from "./Subtitle";
import { AP6_AUDIO_PATH, AP6_COLORS, AP6_SCENES } from "./theme";
import { Watermark } from "./Watermark";

/**
 * Komposisi Utama: AmmarPart6_2D
 * Kisah Ammar bin Yasir Part 6 — Gaya Animasi 2D Editorial Minimalis (2d-edukasi.md & PRD-Animasi-Karakter-SVG.md).
 *
 * Audio: public/audio/amar-6.wav (80,55 detik) + kartu penutup Bersambung (~2,45 detik tail).
 * Total: 83,00 detik / 2.490 frame @ 30 fps, 1080×1920 (9:16).
 */
export const AmmarPart6_2D: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: AP6_COLORS.bg }}>
      <Background />

      {/* Narasi utama asli (tanpa musik latar tambahan) */}
      <Audio src={staticFile(AP6_AUDIO_PATH)} volume={1.0} />

      {/* Adegan 01 – 07 (rapat tanpa celah hitam) */}
      <Sequence
        name="01. Hook: 1 Bata vs 2 Bata"
        from={AP6_SCENES.hook.from}
        durationInFrames={AP6_SCENES.hook.durationInFrames}
      >
        <Scene01Hook />
      </Sequence>

      <Sequence
        name="02. Masjid Nabawi · 1 H"
        from={AP6_SCENES.masjid.from}
        durationInFrames={AP6_SCENES.masjid.durationInFrames}
      >
        <Scene02Masjid />
      </Sequence>

      <Sequence
        name="03. Nubuat Agung"
        from={AP6_SCENES.nubuat.from}
        durationInFrames={AP6_SCENES.nubuat.durationInFrames}
      >
        <Scene03Nubuat />
      </Sequence>

      <Sequence
        name="04. Perang Badar · 2 H"
        from={AP6_SCENES.badar.from}
        durationInFrames={AP6_SCENES.badar.durationInFrames}
      >
        <Scene04Badar />
      </Sequence>

      <Sequence
        name="05. Kabar untuk Ammar"
        from={AP6_SCENES.kabar.from}
        durationInFrames={AP6_SCENES.kabar.durationInFrames}
      >
        <Scene05Kabar />
      </Sequence>

      <Sequence
        name="06. Bersama Bilal & Anshar"
        from={AP6_SCENES.bilal.from}
        durationInFrames={AP6_SCENES.bilal.durationInFrames}
      >
        <Scene06Bilal />
      </Sequence>

      <Sequence
        name="07. Puluhan Tahun Berlalu"
        from={AP6_SCENES.waktu.from}
        durationInFrames={AP6_SCENES.waktu.durationInFrames}
      >
        <Scene07Waktu />
      </Sequence>

      {/* Kartu penutup Bersambung (mulai crossfade 12 frame di akhir "Simpan video ini") */}
      <Sequence
        name="08. EndCard Bersambung"
        from={AP6_SCENES.endCard.from}
        durationInFrames={AP6_SCENES.endCard.durationInFrames}
      >
        <EndCard />
      </Sequence>

      {/* Subtitle progresif per kata (otomatis disembunyikan saat lafaz Arab & EndCard) */}
      <Subtitle />

      {/* Watermark monogram MN asli pojok kanan bawah (opacity 0.35 sesuai 2d-edukasi.md) */}
      <Watermark />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { EndCard } from "./scenes/EndCard";
import { Scene01Recap } from "./scenes/Scene01Recap";
import { Scene02SainsModern } from "./scenes/Scene02SainsModern";
import { Scene03Bioluminesensi } from "./scenes/Scene03Bioluminesensi";
import { Scene04Termodinamika } from "./scenes/Scene04Termodinamika";
import { Scene05LevelDalam } from "./scenes/Scene05LevelDalam";
import { Scene06Konstanta } from "./scenes/Scene06Konstanta";
import { Scene07TigaKitab } from "./scenes/Scene07TigaKitab";
import { Scene08KaidahKalam } from "./scenes/Scene08KaidahKalam";
import { Scene09Sunnatullah } from "./scenes/Scene09Sunnatullah";
import { Scene10Penutup } from "./scenes/Scene10Penutup";
import { Subtitle } from "./Subtitle";
import { NIB2_AUDIO_PATH, NIB2_COLORS, NIB2_SCENES } from "./theme";
import { Watermark } from "./Watermark";

/**
 * Komposisi Utama: NabiIbrahimPart2
 * Jawaban Ilmu Kalam untuk Sains Modern — Mukjizat Nabi Ibrahim AS (Part 2 • TAMAT).
 * Audio: public/audio/Nabi Ibrahim part 2.wav (173,51 detik) + EndCard (~2,59 detik).
 * Total: 176,10 detik / 5.283 frame @ 30 fps, 1080×1920 (9:16).
 */
export const NabiIbrahimPart2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: NIB2_COLORS.darkBg }}>
      <Audio src={staticFile(NIB2_AUDIO_PATH)} volume={1.0} />

      <Sequence name="01. Kilas Balik (AnimatedCoolFireBg)" from={NIB2_SCENES.recap.from} durationInFrames={NIB2_SCENES.recap.durationInFrames}>
        <Scene01Recap />
      </Sequence>
      <Sequence name="02. Tantangan Sains Modern" from={NIB2_SCENES.sainsModern.from} durationInFrames={NIB2_SCENES.sainsModern.durationInFrames}>
        <Scene02SainsModern />
      </Sequence>
      <Sequence name="03. Bioluminesensi vs Oksidasi" from={NIB2_SCENES.bioluminesensi.from} durationInFrames={NIB2_SCENES.bioluminesensi.durationInFrames}>
        <Scene03Bioluminesensi />
      </Sequence>
      <Sequence name="04. Termodinamika Membakar vs Membeku" from={NIB2_SCENES.termodinamika.from} durationInFrames={NIB2_SCENES.termodinamika.durationInFrames}>
        <Scene04Termodinamika />
      </Sequence>
      <Sequence name="05. Satu Level Lebih Dalam" from={NIB2_SCENES.levelDalam.from} durationInFrames={NIB2_SCENES.levelDalam.durationInFrames}>
        <Scene05LevelDalam />
      </Sequence>
      <Sequence name="06. Batas Konstanta Fisika" from={NIB2_SCENES.konstanta.from} durationInFrames={NIB2_SCENES.konstanta.durationInFrames}>
        <Scene06Konstanta />
      </Sequence>
      <Sequence name="07. Jejer 3 Kitab Ahlussunnah" from={NIB2_SCENES.tigaKitab.from} durationInFrames={NIB2_SCENES.tigaKitab.durationInFrames}>
        <Scene07TigaKitab />
      </Sequence>
      <Sequence name="08. Kaidah Imam Al-Ghazali" from={NIB2_SCENES.kaidahKalam.from} durationInFrames={NIB2_SCENES.kaidahKalam.durationInFrames}>
        <Scene08KaidahKalam />
      </Sequence>
      <Sequence name="09. Sunnatullah & Khariqul 'Adah" from={NIB2_SCENES.sunnatullah.from} durationInFrames={NIB2_SCENES.sunnatullah.durationInFrames}>
        <Scene09Sunnatullah />
      </Sequence>
      <Sequence name="10. Kesimpulan Akhir (AnimatedCoolFireBg)" from={NIB2_SCENES.penutup.from} durationInFrames={NIB2_SCENES.penutup.durationInFrames}>
        <Scene10Penutup />
      </Sequence>
      <Sequence name="11. EndCard 3 Kitab Rujukan" from={NIB2_SCENES.endCard.from} durationInFrames={NIB2_SCENES.endCard.durationInFrames}>
        <EndCard />
      </Sequence>

      <Subtitle />
      <Watermark />
    </AbsoluteFill>
  );
};

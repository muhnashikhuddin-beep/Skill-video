import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { EndCard } from "./scenes/EndCard";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02IbrahimFire } from "./scenes/Scene02IbrahimFire";
import { Scene03Quran } from "./scenes/Scene03Quran";
import { Scene04Ulama } from "./scenes/Scene04Ulama";
import { Scene05DuaTeori } from "./scenes/Scene05DuaTeori";
import { Scene06Materialis } from "./scenes/Scene06Materialis";
import { Scene07Kunang } from "./scenes/Scene07Kunang";
import { Scene08Partikel } from "./scenes/Scene08Partikel";
import { Scene09Mukhasshis } from "./scenes/Scene09Mukhasshis";
import { Scene10Cliffhanger } from "./scenes/Scene10Cliffhanger";
import { Subtitle } from "./Subtitle";
import { NIB1_AUDIO_PATH, NIB1_COLORS, NIB1_SCENES } from "./theme";
import { Watermark } from "./Watermark";

/**
 * Komposisi Utama: NabiIbrahimPart1
 * Mukjizat Nabi Ibrahim AS Tidak Terbakar Api — Bedah Sains Abad 19 & Ilmu Kalam
 * dalam Kitab Al-Hushun Al-Hamidiyah (Syaikh Husain al-Jisr, Hlm. 74–76).
 *
 * Audio: public/audio/Nabi Ibrahim part 1-cut.wav (173,425 detik) + EndCard (~2,61 detik).
 * Total: 176,30 detik / 5.289 frame @ 30 fps, 1080×1920 (9:16).
 */
export const NabiIbrahimPart1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: NIB1_COLORS.fireDark }}>
      <Audio src={staticFile(NIB1_AUDIO_PATH)} volume={1.0} />

      <Sequence
        name="01. Hook: Api Kompor & Api Unggun"
        from={NIB1_SCENES.hook.from}
        durationInFrames={NIB1_SCENES.hook.durationInFrames}
      >
        <Scene01Hook />
      </Sequence>

      <Sequence
        name="02. Selamat di Lautan Api"
        from={NIB1_SCENES.ibrahimFire.from}
        durationInFrames={NIB1_SCENES.ibrahimFire.durationInFrames}
      >
        <Scene02IbrahimFire />
      </Sequence>

      <Sequence
        name="03. QS. Al-Anbiya': 69"
        from={NIB1_SCENES.quran.from}
        durationInFrames={NIB1_SCENES.quran.durationInFrames}
      >
        <Scene03Quran />
      </Sequence>

      <Sequence
        name="04. Syaikh Husain al-Jisr & Al-Hushun"
        from={NIB1_SCENES.ulama.from}
        durationInFrames={NIB1_SCENES.ulama.durationInFrames}
      >
        <Scene04Ulama />
      </Sequence>

      <Sequence
        name="05. Tasyjir Dua Teori Sains Abad 19"
        from={NIB1_SCENES.duaTeori.from}
        durationInFrames={NIB1_SCENES.duaTeori.durationInFrames}
      >
        <Scene05DuaTeori />
      </Sequence>

      <Sequence
        name="06. Penolakan Kaum Materialis"
        from={NIB1_SCENES.materialis.from}
        durationInFrames={NIB1_SCENES.materialis.durationInFrames}
      >
        <Scene06Materialis />
      </Sequence>

      <Sequence
        name="07. Logika 1: Kunang-Kunang & Kitab Hlm. 74"
        from={NIB1_SCENES.kunang.from}
        durationInFrames={NIB1_SCENES.kunang.durationInFrames}
      >
        <Scene07Kunang />
      </Sequence>

      <Sequence
        name="08. Logika 2: Tasyjir Gerak Partikel & Kitab Hlm. 75"
        from={NIB1_SCENES.partikel.from}
        durationInFrames={NIB1_SCENES.partikel.durationInFrames}
      >
        <Scene08Partikel />
      </Sequence>

      <Sequence
        name="09. Al-Mukhasshis & Kitab Hlm. 75"
        from={NIB1_SCENES.mukhasshis.from}
        durationInFrames={NIB1_SCENES.mukhasshis.durationInFrames}
      >
        <Scene09Mukhasshis />
      </Sequence>

      <Sequence
        name="10. Tantangan Sains Modern & Part 2"
        from={NIB1_SCENES.cliffhanger.from}
        durationInFrames={NIB1_SCENES.cliffhanger.durationInFrames}
      >
        <Scene10Cliffhanger />
      </Sequence>

      <Sequence
        name="11. EndCard Rujukan & Bersambung"
        from={NIB1_SCENES.endCard.from}
        durationInFrames={NIB1_SCENES.endCard.durationInFrames}
      >
        <EndCard />
      </Sequence>

      <Subtitle />
      <Watermark />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { EndCard } from "./scenes/EndCard";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02Usia } from "./scenes/Scene02Usia";
import { Scene03Senja } from "./scenes/Scene03Senja";
import { Scene04HadisSusu } from "./scenes/Scene04HadisSusu";
import { Scene05Takbir } from "./scenes/Scene05Takbir";
import { Scene06Syahid } from "./scenes/Scene06Syahid";
import { Scene07DoaCta } from "./scenes/Scene07DoaCta";
import { Subtitle } from "./Subtitle";
import { AP7_AUDIO_PATH, AP7_COLORS, AP7_SCENES } from "./theme";
import { Watermark } from "./Watermark";

/**
 * Komposisi Utama: AmmarPart7-2D
 * Kisah Ammar bin Yasir Part 7 (TAMAT) — Syahid di Perang Shiffin (37 H).
 *
 * Audio: public/audio/amar-7.wav (80,96 detik) + kartu penutup Tamat (~2,54 detik tail).
 * Total: 83,50 detik / 2.505 frame @ 30 fps, 1080×1920 (9:16).
 */
export const AmmarPart7_2D: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: AP7_COLORS.duskTop }}>
      <Audio src={staticFile(AP7_AUDIO_PATH)} volume={1.0} />

      <Sequence
        name="01. Hook: Seteguk Susu di Shiffin"
        from={AP7_SCENES.hook.from}
        durationInFrames={AP7_SCENES.hook.durationInFrames}
      >
        <Scene01Hook />
      </Sequence>

      <Sequence
        name="02. Tahun 37 H · >90 Tahun"
        from={AP7_SCENES.usia.from}
        durationInFrames={AP7_SCENES.usia.durationInFrames}
      >
        <Scene02Usia />
      </Sequence>

      <Sequence
        name="03. Senja & Semangkuk Susu"
        from={AP7_SCENES.senja.from}
        durationInFrames={AP7_SCENES.senja.durationInFrames}
      >
        <Scene03Senja />
      </Sequence>

      <Sequence
        name="04. Sabda Tentang Susu"
        from={AP7_SCENES.hadisSusu.from}
        durationInFrames={AP7_SCENES.hadisSusu.durationInFrames}
      >
        <Scene04HadisSusu />
      </Sequence>

      <Sequence
        name="05. Allahu Akbar · Berjumpa Kekasih"
        from={AP7_SCENES.takbir.from}
        durationInFrames={AP7_SCENES.takbir.durationInFrames}
      >
        <Scene05Takbir />
      </Sequence>

      <Sequence
        name="06. Gugur Syahid · Keluarga Yasir"
        from={AP7_SCENES.syahid.from}
        durationInFrames={AP7_SCENES.syahid.durationInFrames}
      >
        <Scene06Syahid />
      </Sequence>

      <Sequence
        name="07. Rahimahumullah & CTA"
        from={AP7_SCENES.doaCta.from}
        durationInFrames={AP7_SCENES.doaCta.durationInFrames}
      >
        <Scene07DoaCta />
      </Sequence>

      <Sequence
        name="08. EndCard Tamat"
        from={AP7_SCENES.endCard.from}
        durationInFrames={AP7_SCENES.endCard.durationInFrames}
      >
        <EndCard />
      </Sequence>

      <Subtitle />
      <Watermark />
    </AbsoluteFill>
  );
};

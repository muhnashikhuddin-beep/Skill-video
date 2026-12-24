import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { CANVAS, COLORS, SCENES } from "./config/theme";
import {
  HookScene,
  HukumDalilScene,
  KetentuanPentingScene,
  PenutupScene,
  StrukturRakaatScene,
  TingkatanBacaanScene,
} from "./scenes";

/**
 * Komposisi utama ShalatGerhana (60 detik / 1.800 frame @ 30 fps, 1080×1920).
 * Seluruh <Sequence> disusun berurutan rapat tanpa celah hitam.
 *
 * TODO: sync audio — tambahkan <Audio src={staticFile("audio/voiceover.mp3")} />
 * setelah file public/audio/voiceover.mp3 tersedia.
 */
export const ShalatGerhanaVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <Sequence
        name="1. Hook"
        from={SCENES.hook.from}
        durationInFrames={SCENES.hook.durationInFrames}
      >
        <HookScene />
      </Sequence>

      <Sequence
        name="2. Hukum & Dalil"
        from={SCENES.hukumDalil.from}
        durationInFrames={SCENES.hukumDalil.durationInFrames}
      >
        <HukumDalilScene />
      </Sequence>

      <Sequence
        name="3. Struktur Utama (1 Rakaat)"
        from={SCENES.strukturRakaat.from}
        durationInFrames={SCENES.strukturRakaat.durationInFrames}
      >
        <StrukturRakaatScene />
      </Sequence>

      <Sequence
        name="4. 3 Tingkatan Bacaan"
        from={SCENES.tingkatanBacaan.from}
        durationInFrames={SCENES.tingkatanBacaan.durationInFrames}
      >
        <TingkatanBacaanScene />
      </Sequence>

      <Sequence
        name="5. Ketentuan Penting"
        from={SCENES.ketentuanPenting.from}
        durationInFrames={SCENES.ketentuanPenting.durationInFrames}
      >
        <KetentuanPentingScene />
      </Sequence>

      <Sequence
        name="6. Penutup"
        from={SCENES.penutup.from}
        durationInFrames={SCENES.penutup.durationInFrames}
      >
        <PenutupScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={CANVAS.id}
        component={ShalatGerhanaVideo}
        durationInFrames={CANVAS.totalFrames}
        fps={CANVAS.fps}
        width={CANVAS.width}
        height={CANVAS.height}
      />
    </>
  );
};

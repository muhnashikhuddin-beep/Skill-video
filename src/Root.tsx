import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { CANVAS, COLORS, SCENES } from "./config/theme";
import {
  HookScene,
  HukumDalilScene,
  KetentuanPentingScene,
  PenutupScene,
  StrukturRakaatScene,
  TingkatanBacaanScene,
} from "./scenes";
import { WuduIdzarVideo } from "./scenes/WuduIdzarVideo";
import { WuduIdzar3DVideo } from "./scenes/WuduIdzar3DVideo";
import { WUDU_FPS, WUDU_TOTAL_FRAMES } from "./config/wuduIdzar";
import { IltifatVideo } from "./scenes/IltifatVideo";
import { IltifatTiming } from "./config/iltifatData";
import iltifatTimingJson from "./config/iltifatTiming.json";
import {
  HIJRAH_FPS,
  HIJRAH_TOTAL_FRAMES,
  HijrahMadinahVideo,
} from "./scenes/HijrahMadinahVideo";
import {
  BILAL_FPS,
  BILAL_TOTAL_FRAMES,
  BilalBinRabahVideo,
} from "./scenes/BilalBinRabahVideo";

const iltifatTiming = iltifatTimingJson as IltifatTiming;

/**
 * Komposisi utama ShalatGerhana (79,00 detik / 2.370 frame @ 30 fps, 1080×1920).
 * Disinkronkan dengan public/audio/voiceover.wav (durasi asli 78,98 detik).
 * Seluruh <Sequence> disusun berurutan rapat tanpa celah hitam.
 */
export const ShalatGerhanaVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <Audio src={staticFile("audio/voiceover.wav")} />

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
      <Composition
        id="WuduIdzar"
        component={WuduIdzarVideo}
        durationInFrames={WUDU_TOTAL_FRAMES}
        fps={WUDU_FPS}
        width={CANVAS.width}
        height={CANVAS.height}
      />
      <Composition
        id="WuduIdzar3D"
        component={WuduIdzar3DVideo}
        durationInFrames={WUDU_TOTAL_FRAMES}
        fps={WUDU_FPS}
        width={CANVAS.width}
        height={CANVAS.height}
      />
      <Composition
        id="BabIltifat"
        component={IltifatVideo}
        durationInFrames={Math.max(1, iltifatTiming.totalFrames)}
        fps={iltifatTiming.fps || 30}
        width={1080}
        height={1920}
        defaultProps={iltifatTiming}
      />
      <Composition
        id="HijrahMadinah"
        component={HijrahMadinahVideo}
        durationInFrames={HIJRAH_TOTAL_FRAMES}
        fps={HIJRAH_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BilalBinRabah"
        component={BilalBinRabahVideo}
        durationInFrames={BILAL_TOTAL_FRAMES}
        fps={BILAL_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};

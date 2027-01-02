import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Composition,
  Sequence,
  registerRoot,
  staticFile,
} from "remotion";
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
import {
  BILAL1_FPS,
  BILAL1_TOTAL_FRAMES,
  BilalBinRabahPart1Video,
} from "./scenes/BilalBinRabahPart1Video";
import {
  BILAL2_FPS,
  BILAL2_TOTAL_FRAMES,
  BilalBinRabahPart2Video,
} from "./scenes/BilalBinRabahPart2Video";
import {
  BILAL3_FPS,
  BILAL3_TOTAL_FRAMES,
  BilalBinRabahPart3Video,
} from "./scenes/BilalBinRabahPart3Video";
import {
  BILAL4_FPS,
  BILAL4_TOTAL_FRAMES,
  BilalBinRabahPart4Video,
} from "./scenes/BilalBinRabahPart4Video";
import {
  BILAL5_FPS,
  BILAL5_TOTAL_FRAMES,
  BilalBinRabahPart5Video,
} from "./scenes/BilalBinRabahPart5Video";
import {
  AMMAR1_FPS,
  AMMAR1_TOTAL_FRAMES,
  AmmarBinYasirPart1Video,
} from "./scenes/AmmarBinYasirPart1Video";
import { AmmarPart1Video } from "./scenes/AmmarPart1Video";
import {
  AMMAR_PART1_AUDIO_PATH,
  AMMAR_PART1_DEFAULT_FRAMES,
  AMMAR_PART1_FPS,
  AMMAR_PART1_HEIGHT,
  AMMAR_PART1_WIDTH,
} from "./data/ammarPart1";
import { AmmarPart5Video } from "./scenes/AmmarPart5Video";
import {
  AMMAR_PART5_FPS,
  AMMAR_PART5_HEIGHT,
  AMMAR_PART5_TOTAL_FRAMES,
  AMMAR_PART5_WIDTH,
} from "./data/ammarPart5";
import { getWavDurationInSeconds } from "./lib/audioDuration";
import {
  RUKUN_WUDHU_FPS,
  RUKUN_WUDHU_TOTAL_FRAMES,
  RukunWudhuVideo,
} from "./scenes/RukunWudhuVideo";
import {
  HUSHUN_AUDIO_FILE,
  HUSHUN_FPS,
  HUSHUN_TOTAL_FRAMES,
} from "./hushunScenes";
import { HushunHamidiyyahVideo } from "./scenes/HushunHamidiyyahVideo";
import {
  MUKJIZAT_AUDIO_FILE,
  MUKJIZAT_FPS,
  MUKJIZAT_TOTAL_FRAMES,
} from "./data/mukjizat-pangan-air-part1";
import { MukjizatPanganAirPart1Video } from "./scenes/MukjizatPanganAirPart1Video";
import {
  MUKJIZAT2_AUDIO_FILE,
  MUKJIZAT2_FPS,
  MUKJIZAT2_TOTAL_FRAMES,
} from "./data/mukjizat-pangan-air-part2";
import { MukjizatPanganAirPart2Video } from "./scenes/MukjizatPanganAirPart2Video";
import {
  MUKJIZAT3_AUDIO_FILE,
  MUKJIZAT3_FPS,
  MUKJIZAT3_TOTAL_FRAMES,
} from "./data/mukjizat-pangan-air-part3";
import { MukjizatPanganAirPart3Video } from "./scenes/MukjizatPanganAirPart3Video";
import {
  HUSHUN_V2_AUDIO_FILE,
  HUSHUN_V2_CUT_FRAMES,
  HUSHUN_V2_FPS,
  HUSHUN_V2_TOTAL_FRAMES,
} from "./hushunV2Scenes";
import { HushunV2Video } from "./scenes/HushunV2Video";
import { VideoTutorial } from "./VideoTutorial";
import {
  ALJAM3_AUDIO_FILE,
  ALJAM3_FPS,
  ALJAM3_HEIGHT,
  ALJAM3_TOTAL_FRAMES,
  ALJAM3_WIDTH,
} from "./data/scenes";
import {
  SEMBE_AUDIO_FILE,
  SEMBE_FPS,
  SEMBE_OUTRO_HOLD_SEC,
  SEMBE_TOTAL_FRAMES,
} from "./data/sembelihanData";
import { SembelihanVideo } from "./scenes/SembelihanVideo";
import { Demo2D } from "./videos/Demo2D/Demo2D";
import { DEMO2D_CANVAS } from "./videos/Demo2D/theme";
import { SejarahMasehiVideo } from "./videos/SejarahMasehi";
import { SM_AUDIO_FILE, SM_CANVAS } from "./videos/SejarahMasehi/constants";
import { AmmarPart6_2D } from "./videos/AmmarPart6_2D/AmmarPart6_2D";
import { AP6_CANVAS } from "./videos/AmmarPart6_2D/theme";
import { AmmarPart7_2D } from "./videos/AmmarPart7_2D/AmmarPart7_2D";
import { AP7_CANVAS } from "./videos/AmmarPart7_2D/theme";
import { NabiIbrahimPart1 } from "./videos/NabiIbrahimPart1/NabiIbrahimPart1";
import {
  NIB1_FPS,
  NIB1_HEIGHT,
  NIB1_TOTAL_FRAMES,
  NIB1_WIDTH,
} from "./videos/NabiIbrahimPart1/theme";
import { NabiIbrahimPart2 } from "./videos/NabiIbrahimPart2/NabiIbrahimPart2";
import {
  NIB2_FPS,
  NIB2_HEIGHT,
  NIB2_TOTAL_FRAMES,
  NIB2_WIDTH,
} from "./videos/NabiIbrahimPart2/theme";

const iltifatTiming = iltifatTimingJson as IltifatTiming;

const calculateAmmarPart1Metadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(AMMAR_PART1_AUDIO_PATH)
  );
  return {
    durationInFrames: Math.max(1, Math.ceil(durationInSeconds * AMMAR_PART1_FPS)),
    fps: AMMAR_PART1_FPS,
    width: AMMAR_PART1_WIDTH,
    height: AMMAR_PART1_HEIGHT,
  };
};

const calculateHushunMetadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(HUSHUN_AUDIO_FILE)
  );
  return {
    durationInFrames: Math.max(1, Math.ceil(durationInSeconds * HUSHUN_FPS)),
    fps: HUSHUN_FPS,
    width: 1080,
    height: 1920,
  };
};

const calculateMukjizatMetadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(MUKJIZAT_AUDIO_FILE)
  );
  return {
    durationInFrames: Math.max(1, Math.ceil(durationInSeconds * MUKJIZAT_FPS)),
    fps: MUKJIZAT_FPS,
    width: 1080,
    height: 1920,
  };
};

const calculateMukjizat2Metadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(MUKJIZAT2_AUDIO_FILE)
  );
  return {
    durationInFrames: Math.max(1, Math.ceil(durationInSeconds * MUKJIZAT2_FPS)),
    fps: MUKJIZAT2_FPS,
    width: 1080,
    height: 1920,
  };
};

const calculateMukjizat3Metadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(MUKJIZAT3_AUDIO_FILE)
  );
  return {
    durationInFrames: Math.max(1, Math.ceil(durationInSeconds * MUKJIZAT3_FPS)),
    fps: MUKJIZAT3_FPS,
    width: 1080,
    height: 1920,
  };
};

const calculateHushunV2Metadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  const durationInSeconds = await getWavDurationInSeconds(
    staticFile(HUSHUN_V2_AUDIO_FILE)
  );
  return {
    durationInFrames: Math.max(
      1,
      Math.ceil(durationInSeconds * HUSHUN_V2_FPS) - HUSHUN_V2_CUT_FRAMES
    ),
    fps: HUSHUN_V2_FPS,
    width: 1080,
    height: 1920,
  };
};

const calculateAljam3Metadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  try {
    const durationInSeconds = await getWavDurationInSeconds(
      staticFile(ALJAM3_AUDIO_FILE)
    );
    return {
      durationInFrames: Math.max(1, Math.ceil(durationInSeconds * ALJAM3_FPS)),
      fps: ALJAM3_FPS,
      width: ALJAM3_WIDTH,
      height: ALJAM3_HEIGHT,
    };
  } catch {
    return {
      durationInFrames: ALJAM3_TOTAL_FRAMES,
      fps: ALJAM3_FPS,
      width: ALJAM3_WIDTH,
      height: ALJAM3_HEIGHT,
    };
  }
};

const calculateSejarahMasehiMetadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  try {
    const durationInSeconds = await getWavDurationInSeconds(
      staticFile(SM_AUDIO_FILE)
    );
    return {
      durationInFrames: Math.max(1, Math.ceil(durationInSeconds * SM_CANVAS.fps)),
      fps: SM_CANVAS.fps,
      width: SM_CANVAS.width,
      height: SM_CANVAS.height,
    };
  } catch {
    return {
      durationInFrames: SM_CANVAS.defaultTotalFrames,
      fps: SM_CANVAS.fps,
      width: SM_CANVAS.width,
      height: SM_CANVAS.height,
    };
  }
};

const calculateSembelihanMetadata: CalculateMetadataFunction<
  Record<string, unknown>
> = async () => {
  try {
    const durationInSeconds = await getWavDurationInSeconds(
      staticFile(SEMBE_AUDIO_FILE)
    );
    return {
      durationInFrames: Math.max(
        1,
        Math.ceil((durationInSeconds + SEMBE_OUTRO_HOLD_SEC) * SEMBE_FPS)
      ),
      fps: SEMBE_FPS,
      width: 1080,
      height: 1920,
    };
  } catch {
    return {
      durationInFrames: SEMBE_TOTAL_FRAMES,
      fps: SEMBE_FPS,
      width: 1080,
      height: 1920,
    };
  }
};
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
      <Composition
        id="BilalBinRabahPart1"
        component={BilalBinRabahPart1Video}
        durationInFrames={BILAL1_TOTAL_FRAMES}
        fps={BILAL1_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BilalBinRabahPart2"
        component={BilalBinRabahPart2Video}
        durationInFrames={BILAL2_TOTAL_FRAMES}
        fps={BILAL2_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BilalBinRabahPart3"
        component={BilalBinRabahPart3Video}
        durationInFrames={BILAL3_TOTAL_FRAMES}
        fps={BILAL3_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BilalBinRabahPart4"
        component={BilalBinRabahPart4Video}
        durationInFrames={BILAL4_TOTAL_FRAMES}
        fps={BILAL4_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="BilalBinRabahPart5"
        component={BilalBinRabahPart5Video}
        durationInFrames={BILAL5_TOTAL_FRAMES}
        fps={BILAL5_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AmmarBinYasirPart1"
        component={AmmarBinYasirPart1Video}
        durationInFrames={AMMAR1_TOTAL_FRAMES}
        fps={AMMAR1_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AmmarPart1"
        component={AmmarPart1Video}
        durationInFrames={AMMAR_PART1_DEFAULT_FRAMES}
        fps={AMMAR_PART1_FPS}
        width={AMMAR_PART1_WIDTH}
        height={AMMAR_PART1_HEIGHT}
        calculateMetadata={calculateAmmarPart1Metadata}
      />
      <Composition
        id="AmmarPart5"
        component={AmmarPart5Video}
        durationInFrames={AMMAR_PART5_TOTAL_FRAMES}
        fps={AMMAR_PART5_FPS}
        width={AMMAR_PART5_WIDTH}
        height={AMMAR_PART5_HEIGHT}
      />
      <Composition
        id="RukunWudhu"
        component={RukunWudhuVideo}
        durationInFrames={RUKUN_WUDHU_TOTAL_FRAMES}
        fps={RUKUN_WUDHU_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="HushunHamidiyyah"
        component={HushunHamidiyyahVideo}
        durationInFrames={HUSHUN_TOTAL_FRAMES}
        fps={HUSHUN_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateHushunMetadata}
      />
      <Composition
        id="MukjizatPanganAirPart1"
        component={MukjizatPanganAirPart1Video}
        durationInFrames={MUKJIZAT_TOTAL_FRAMES}
        fps={MUKJIZAT_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateMukjizatMetadata}
      />
      <Composition
        id="MukjizatPanganAirPart2"
        component={MukjizatPanganAirPart2Video}
        durationInFrames={MUKJIZAT2_TOTAL_FRAMES}
        fps={MUKJIZAT2_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateMukjizat2Metadata}
      />
      <Composition
        id="MukjizatPanganAirPart3"
        component={MukjizatPanganAirPart3Video}
        durationInFrames={MUKJIZAT3_TOTAL_FRAMES}
        fps={MUKJIZAT3_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateMukjizat3Metadata}
      />
      <Composition
        id="HushunV2"
        component={HushunV2Video}
        durationInFrames={HUSHUN_V2_TOTAL_FRAMES}
        fps={HUSHUN_V2_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateHushunV2Metadata}
      />
      <Composition
        id="Aljam3GeminiTutorial"
        component={VideoTutorial}
        durationInFrames={ALJAM3_TOTAL_FRAMES}
        fps={ALJAM3_FPS}
        width={ALJAM3_WIDTH}
        height={ALJAM3_HEIGHT}
        calculateMetadata={calculateAljam3Metadata}
      />
      <Composition
        id="FikihSembelihan"
        component={SembelihanVideo}
        durationInFrames={SEMBE_TOTAL_FRAMES}
        fps={SEMBE_FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateSembelihanMetadata}
      />
      <Composition
        id={DEMO2D_CANVAS.id}
        component={Demo2D}
        durationInFrames={DEMO2D_CANVAS.totalFrames}
        fps={DEMO2D_CANVAS.fps}
        width={DEMO2D_CANVAS.width}
        height={DEMO2D_CANVAS.height}
      />
      <Composition
        id={SM_CANVAS.id}
        component={SejarahMasehiVideo}
        durationInFrames={SM_CANVAS.defaultTotalFrames}
        fps={SM_CANVAS.fps}
        width={SM_CANVAS.width}
        height={SM_CANVAS.height}
        calculateMetadata={calculateSejarahMasehiMetadata}
      />
      <Composition
        id={AP6_CANVAS.id}
        component={AmmarPart6_2D}
        durationInFrames={AP6_CANVAS.totalFrames}
        fps={AP6_CANVAS.fps}
        width={AP6_CANVAS.width}
        height={AP6_CANVAS.height}
      />
      <Composition
        id={AP7_CANVAS.id}
        component={AmmarPart7_2D}
        durationInFrames={AP7_CANVAS.totalFrames}
        fps={AP7_CANVAS.fps}
        width={AP7_CANVAS.width}
        height={AP7_CANVAS.height}
      />
      <Composition
        id="NabiIbrahimPart1"
        component={NabiIbrahimPart1}
        durationInFrames={NIB1_TOTAL_FRAMES}
        fps={NIB1_FPS}
        width={NIB1_WIDTH}
        height={NIB1_HEIGHT}
      />
      <Composition
        id="NabiIbrahimPart2"
        component={NabiIbrahimPart2}
        durationInFrames={NIB2_TOTAL_FRAMES}
        fps={NIB2_FPS}
        width={NIB2_WIDTH}
        height={NIB2_HEIGHT}
      />
    </>
  );
};

registerRoot(RemotionRoot);

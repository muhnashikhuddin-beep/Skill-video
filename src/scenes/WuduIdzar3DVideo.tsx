import React, { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  interpolateColors,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CANVAS, COLORS } from "../config/theme";
import {
  DialogTurn,
  WUDU_DIALOG_FRAMES,
  WUDU_DIALOG_TURNS,
  WUDU_INTRO_FRAMES,
  WUDU_TOTAL_FRAMES,
} from "../config/wuduIdzar";
import { Character3D } from "../components/wudu3d/Character3D";
import { IdzarHeadModel3D } from "../components/wudu3d/IdzarHeadModel3D";
import { Wudu3DOverlays } from "../components/wudu3d/Wudu3DOverlays";
import { WuduStage3D } from "../components/wudu3d/WuduStage3D";

/**
 * Mengatur posisi & target kamera secara halus dan deterministik per frame:
 * - Intro (0–90): framing keran air + Fatimah & Zainab.
 * - Dialog umum (1, 2, 4, 6): framing dua karakter.
 * - Penjelasan 'idzar (3 & 5): zoom/pan halus ke model kepala/telinga 3D.
 * - Outro (terakhir 90): camera pull back perlahan.
 */
const CameraRig: React.FC<{
  frame: number;
  turnId: number;
  isIntro: boolean;
  isOutro: boolean;
}> = ({ frame, turnId, isIntro, isOutro }) => {
  const { camera } = useThree();

  const outroStart = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES;

  // Target posisi kamera dasar berdasarkan fase cerita
  let px = 0;
  let py = 1.95;
  let pz = 5.4;
  let lx = 0;
  let ly = 1.28;
  let lz = 0;

  if (isIntro) {
    const t = interpolate(frame, [0, WUDU_INTRO_FRAMES], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    px = interpolate(t, [0, 1], [-1.35, -0.2]);
    py = interpolate(t, [0, 1], [1.65, 1.92]);
    pz = interpolate(t, [0, 1], [4.35, 5.2]);
    lx = interpolate(t, [0, 1], [-0.95, 0]);
    ly = interpolate(t, [0, 1], [0.95, 1.25]);
    lz = 0.1;
  } else if (isOutro) {
    const t = interpolate(frame, [outroStart, WUDU_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    px = interpolate(t, [0, 1], [0, 0.35]);
    py = interpolate(t, [0, 1], [1.95, 2.75]);
    pz = interpolate(t, [0, 1], [5.4, 8.2]);
    lx = 0;
    ly = interpolate(t, [0, 1], [1.28, 1.1]);
    lz = 0;
  } else if (turnId === 3 || turnId === 5) {
    // Zoom halus ke model diagram kepala/wajah 3D di tengah panggung
    const turn = WUDU_DIALOG_TURNS.find((d) => d.id === turnId)!;
    const local = frame - WUDU_INTRO_FRAMES - turn.fromFrame;
    const zoomIn = interpolate(local, [0, 26], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    px = interpolate(zoomIn, [0, 1], [0, -0.18]);
    py = interpolate(zoomIn, [0, 1], [1.95, 2.02]);
    pz = interpolate(zoomIn, [0, 1], [5.35, 2.45]);
    lx = 0;
    ly = interpolate(zoomIn, [0, 1], [1.28, 1.98]);
    lz = interpolate(zoomIn, [0, 1], [0, -0.55]);
  } else if (turnId === 1) {
    px = -0.55;
    py = 1.92;
    pz = 4.95;
    lx = -0.12;
    ly = 1.3;
  } else if (turnId === 2) {
    px = 0.55;
    py = 1.92;
    pz = 4.95;
    lx = 0.14;
    ly = 1.3;
  } else if (turnId === 4) {
    px = 0.6;
    py = 1.88;
    pz = 4.65;
    lx = 0.28;
    ly = 1.34;
  } else if (turnId === 6) {
    px = 0.2;
    py = 1.96;
    pz = 5.1;
    lx = 0.12;
    ly = 1.32;
  }

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, lx, ly, lz]);

  // Set langsung juga saat render frame agar selalu sinkron pada headless Chromium
  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);

  return null;
};

/**
 * Konten 3D internal di dalam `<ThreeCanvas>`.
 */
const Wudu3DSceneContent: React.FC = () => {
  const frame = useCurrentFrame();

  const isIntro = frame < WUDU_INTRO_FRAMES;
  const outroStart = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES;
  const isOutro = frame >= outroStart;
  const dialogFrame = Math.max(
    0,
    Math.min(WUDU_DIALOG_FRAMES - 1, frame - WUDU_INTRO_FRAMES),
  );

  const currentTurn: DialogTurn =
    WUDU_DIALOG_TURNS.find(
      (turn) => dialogFrame >= turn.fromFrame && dialogFrame < turn.toFrame,
    ) ?? WUDU_DIALOG_TURNS[WUDU_DIALOG_TURNS.length - 1];

  const showHeadModel = !isIntro && !isOutro && (currentTurn.id === 3 || currentTurn.id === 5);

  // Transisi warna langit halus: cerah kalem di awal -> hangat keemasan di akhir
  const skyColor = interpolateColors(
    frame,
    [0, WUDU_TOTAL_FRAMES * 0.55, WUDU_TOTAL_FRAMES],
    ["#DCEEF8", "#EAECE9", "#F6DFC0"],
  );

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 9, 24]} />

      {/* Pencahayaan lembut bergaya matte/cel bersih */}
      <hemisphereLight args={["#FFFFFF", "#E6D8C5", 0.95]} />
      <directionalLight
        position={[4.5, 7.5, 5.5]}
        intensity={1.15}
        color={frame > WUDU_TOTAL_FRAMES * 0.7 ? "#FFE8C8" : "#FFFDF8"}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3.5, 3]} intensity={0.4} color="#CFE9F7" />

      <CameraRig
        frame={frame}
        turnId={currentTurn.id}
        isIntro={isIntro}
        isOutro={isOutro}
      />

      {/* Panggung tempat wudu low-poly 3D */}
      <WuduStage3D />

      {/* 2 Karakter Low-Poly 3D: Zainab (kiri) & Fatimah (kanan) */}
      <Character3D
        speaker="zainab"
        position={[-0.95, 0, 0.25]}
        rotationY={0.42}
        active={!isIntro && !isOutro && currentTurn.speaker === "zainab"}
        turnId={currentTurn.id}
      />
      <Character3D
        speaker="fatimah"
        position={[0.95, 0, 0.25]}
        rotationY={-0.42}
        active={!isIntro && !isOutro && currentTurn.speaker === "fatimah"}
        turnId={currentTurn.id}
      />

      {/* Model kepala/wajah samping 3D saat Zainab menjelaskan 'idzar */}
      <IdzarHeadModel3D
        position={[0, 1.98, -0.55]}
        visible={showHeadModel}
        mode={currentTurn.diagramMode}
      />
    </>
  );
};

/**
 * Komposisi 3D baru "WuduIdzar3D" (57.27 detik / 1718 frame @ 30 fps, 1080×1920):
 * - Audio air keran: public/audio/air-wudu.wav (frame 0–150, fade-out halus saat dialog masuk).
 * - Audio dialog: public/audio/voiceover.wav mulai frame 90 (setelah intro 3 detik).
 * - Render lokal dengan @remotion/three, three, & @react-three/fiber.
 */
export const WuduIdzar3DVideo: React.FC = () => {
  const { width, height } = useVideoConfig();

  const waterVolume = (frame: number): number => {
    if (frame <= 85) return 0.35;
    if (frame <= 90) {
      return interpolate(frame, [85, 90], [0.35, 0.08], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (frame <= 150) {
      return interpolate(frame, [90, 150], [0.08, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    return 0;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      {/* Efek suara air keran lembut mulai frame 0 */}
      <Audio
        src={staticFile("audio/air-wudu.wav")}
        volume={waterVolume}
        endAt={150}
      />

      {/* Audio dialog utama mulai frame 90 (setelah intro 3 detik) */}
      <Sequence
        name="Audio Dialog WuduIdzar3D"
        from={WUDU_INTRO_FRAMES}
        durationInFrames={WUDU_DIALOG_FRAMES}
      >
        <Audio src={staticFile("audio/voiceover.wav")} />
      </Sequence>

      {/* Canvas 3D */}
      <ThreeCanvas
        width={width || CANVAS.width}
        height={height || CANVAS.height}
        shadows
        camera={{ fov: 38, near: 0.1, far: 80, position: [0, 1.95, 5.4] }}
      >
        <Wudu3DSceneContent />
      </ThreeCanvas>

      {/* Overlay 2D (Judul Intro, Efek Komik, Callout Label, Kartu Ibarat Amiri, Subtitle Highlight Kuning, Outro) */}
      <Wudu3DOverlays />
    </AbsoluteFill>
  );
};

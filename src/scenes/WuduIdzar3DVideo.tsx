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
import { Character3D, CharacterPose } from "../components/wudu3d/Character3D";
import { HairCrossSection3D } from "../components/wudu3d/HairCrossSection3D";
import { IdzarHeadModel3D } from "../components/wudu3d/IdzarHeadModel3D";
import { Wudu3DOverlays } from "../components/wudu3d/Wudu3DOverlays";
import { WuduStage3D } from "../components/wudu3d/WuduStage3D";
import { WatermarkOverlay } from "../components/WatermarkOverlay";

/**
 * Kamera dinamis (anti-kaku) per adegan:
 * - Adegan 0 (0–90): close-up keran -> geser ke Fatimah -> melebar ke Zainab ("?").
 * - Adegan 1 (Giliran 1): sudut samping keduanya.
 * - Adegan 2 (Giliran 2): medium close-up Fatimah.
 * - Adegan 3 (Giliran 3): zoom-in model kepala 3D (kedua karakter disingkirkan!).
 * - Adegan 4 (Giliran 4): Fatimah berpikir -> zoom makro rambut tebal 'idzar.
 * - Adegan 5 (Giliran 5): penampang melintang kulit & rambut 3D (air menembus ke kulit).
 * - Adegan 6 (Giliran 6): kembali ke tempat wudu (pencahayaan lebih hangat).
 * - Adegan 7 (Outro): pull back perlahan.
 */
const CameraRig: React.FC<{
  frame: number;
  turnId: number;
  turnLocal: number;
  isIntro: boolean;
  isOutro: boolean;
}> = ({ frame, turnId, turnLocal, isIntro, isOutro }) => {
  const { camera } = useThree();
  const outroStart = WUDU_INTRO_FRAMES + WUDU_DIALOG_FRAMES;

  let px = 0;
  let py = 1.9;
  let pz = 5.4;
  let lx = 0;
  let ly = 1.28;
  let lz = 0;

  if (isIntro) {
    if (frame < 34) {
      const t = interpolate(frame, [0, 34], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      px = interpolate(t, [0, 1], [-1.95, -1.0]);
      py = interpolate(t, [0, 1], [1.18, 1.72]);
      pz = interpolate(t, [0, 1], [2.45, 3.85]);
      lx = interpolate(t, [0, 1], [-1.92, -0.35]);
      ly = interpolate(t, [0, 1], [0.72, 1.38]);
      lz = 0.35;
    } else {
      const t = interpolate(frame, [34, 90], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      px = interpolate(t, [0, 1], [-1.0, 0.0]);
      py = interpolate(t, [0, 1], [1.72, 1.95]);
      pz = interpolate(t, [0, 1], [3.85, 5.25]);
      lx = interpolate(t, [0, 1], [-0.35, 0.0]);
      ly = interpolate(t, [0, 1], [1.38, 1.28]);
      lz = interpolate(t, [0, 1], [0.35, 0.1]);
    }
  } else if (isOutro) {
    const t = interpolate(frame, [outroStart, WUDU_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    px = interpolate(t, [0, 1], [0.15, 0.45]);
    py = interpolate(t, [0, 1], [1.96, 2.85]);
    pz = interpolate(t, [0, 1], [5.15, 8.6]);
    lx = 0;
    ly = interpolate(t, [0, 1], [1.28, 1.1]);
  } else if (turnId === 1) {
    const pan = interpolate(turnLocal, [0, 208], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    px = interpolate(pan, [0, 1], [-1.15, -0.55]);
    py = 1.9;
    pz = interpolate(pan, [0, 1], [5.05, 4.7]);
    lx = interpolate(pan, [0, 1], [0.0, 0.18]);
    ly = 1.32;
  } else if (turnId === 2) {
    const z = interpolate(turnLocal, [0, 28], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    px = interpolate(z, [0, 1], [0.1, 0.88]);
    py = interpolate(z, [0, 1], [1.9, 1.76]);
    pz = interpolate(z, [0, 1], [4.95, 3.65]);
    lx = interpolate(z, [0, 1], [0.15, 0.72]);
    ly = 1.48;
  } else if (turnId === 3) {
    // Zoom-in fokus ke model kepala/telinga 3D (menampilkan Kepala & 'Idzar secara utuh)
    const z = interpolate(turnLocal, [0, 24], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    px = interpolate(z, [0, 1], [0.25, -0.06]);
    py = 1.96;
    pz = interpolate(z, [0, 1], [4.6, 3.45]);
    lx = 0;
    ly = 1.96;
    lz = -0.3;
  } else if (turnId === 4) {
    if (turnLocal < 65) {
      // Sekilas Fatimah berpikir (tangan di dagu)
      px = 0.78;
      py = 1.78;
      pz = 3.7;
      lx = 0.65;
      ly = 1.48;
    } else {
      // Zoom makro permukaan kulit & rambut lebat
      const z = interpolate(turnLocal, [65, 86], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      px = interpolate(z, [0, 1], [0.3, 0.15]);
      py = interpolate(z, [0, 1], [2.1, 2.25]);
      pz = interpolate(z, [0, 1], [3.6, 3.05]);
      lx = 0;
      ly = 1.88;
      lz = 0;
    }
  } else if (turnId === 5) {
    // Sorot penampang melintang (cross-section) kulit & rambut
    px = Math.sin(turnLocal * 0.015) * 0.2;
    py = 2.15;
    pz = 3.1;
    lx = 0;
    ly = 1.85;
    lz = 0;
  } else if (turnId === 6) {
    const t = interpolate(turnLocal, [0, 187], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    px = interpolate(t, [0, 1], [-0.45, 0.25]);
    py = 1.92;
    pz = interpolate(t, [0, 1], [5.1, 4.75]);
    lx = 0;
    ly = 1.3;
  }

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, lx, ly, lz]);

  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);

  return null;
};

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
  const turnLocal = Math.max(0, dialogFrame - currentTurn.fromFrame);

  // Satu Adegan, Satu Fokus: singkirkan kedua karakter saat bedah anatomi / penampang rambut
  const isDissectionMode =
    !isIntro &&
    !isOutro &&
    (currentTurn.id === 3 ||
      (currentTurn.id === 4 && turnLocal >= 65) ||
      currentTurn.id === 5);

  const showHeadModel = !isIntro && !isOutro && currentTurn.id === 3;
  const showCrossSection =
    !isIntro &&
    !isOutro &&
    ((currentTurn.id === 4 && turnLocal >= 65) || currentTurn.id === 5);

  // Pose karakter per adegan
  let zainabPose: CharacterPose = "idle";
  let fatimahPose: CharacterPose = "idle";
  if (isIntro) {
    zainabPose = frame >= 45 ? "intro-glance" : "idle";
    fatimahPose = "intro-tuck";
  } else if (isOutro) {
    zainabPose = "thumbs-up";
    fatimahPose = "idle";
  } else if (currentTurn.id === 1) {
    zainabPose = "point-temple";
    fatimahPose = "idle";
  } else if (currentTurn.id === 2) {
    zainabPose = "idle";
    fatimahPose = "awkward-touch";
  } else if (currentTurn.id === 4) {
    zainabPose = "idle";
    fatimahPose = "think-chin";
  } else if (currentTurn.id === 6) {
    zainabPose = "thumbs-up";
    fatimahPose = "wash-face";
  }

  // Warna langit & pencahayaan meredup halus saat bedah anatomi, menghangat di akhir
  const skyBase = interpolateColors(
    frame,
    [0, WUDU_TOTAL_FRAMES * 0.6, WUDU_TOTAL_FRAMES],
    ["#DCEEF8", "#E8ECE9", "#F7DFC0"],
  );
  const skyColor = isDissectionMode ? "#CDD8DE" : skyBase;
  const lightIntensity = isDissectionMode ? 0.85 : 1.15;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 8, 22]} />

      <hemisphereLight
        args={["#FFFFFF", "#E6D8C5", isDissectionMode ? 0.72 : 0.95]}
      />
      <directionalLight
        position={[4.5, 7.5, 5.5]}
        intensity={lightIntensity}
        color={frame > WUDU_TOTAL_FRAMES * 0.75 ? "#FFE8C8" : "#FFFDF8"}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3.5, 3]} intensity={0.4} color="#CFE9F7" />

      <CameraRig
        frame={frame}
        turnId={currentTurn.id}
        turnLocal={turnLocal}
        isIntro={isIntro}
        isOutro={isOutro}
      />

      <WuduStage3D />

      {/* Kedua karakter disingkirkan saat pembedahan anatomi / penampang rambut */}
      <Character3D
        speaker="zainab"
        position={[-0.95, 0, 0.25]}
        rotationY={0.42}
        active={!isIntro && !isOutro && currentTurn.speaker === "zainab"}
        pose={zainabPose}
        visible={!isDissectionMode}
      />
      <Character3D
        speaker="fatimah"
        position={[0.95, 0, 0.25]}
        rotationY={isIntro || currentTurn.id === 6 ? -1.1 : -0.42}
        active={!isIntro && !isOutro && currentTurn.speaker === "fatimah"}
        pose={fatimahPose}
        visible={!isDissectionMode}
      />

      {/* Adegan 3: Model kepala 3D profil samping */}
      <IdzarHeadModel3D
        position={[0, 1.92, -0.3]}
        visible={showHeadModel}
        localFrame={turnLocal}
      />

      {/* Adegan 4 & 5: Peraga makro / penampang melintang kulit & rambut 3D */}
      <HairCrossSection3D
        position={[0, 1.85, 0]}
        visible={showCrossSection}
        mode={currentTurn.id === 5 ? "cross-section" : "outer-only"}
        localFrame={currentTurn.id === 5 ? turnLocal : Math.max(0, turnLocal - 65)}
      />
    </>
  );
};

/**
 * Komposisi 3D lengkap "WuduIdzar3D" (90 intro + 1538 dialog + 90 outro = 1718 frame @ 30 fps).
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
      {/* Efek air keran lembut (intro frame 0–150) */}
      <Audio
        src={staticFile("audio/air-wudu.wav")}
        volume={waterVolume}
        endAt={150}
      />

      {/* Audio dialog utama (mulai frame 90 setelah intro 3 detik) */}
      <Sequence
        name="Audio Dialog WuduIdzar3D"
        from={WUDU_INTRO_FRAMES}
        durationInFrames={WUDU_DIALOG_FRAMES}
      >
        <Audio src={staticFile("audio/voiceover.wav")} />
      </Sequence>

      {/* === MICRO-SFX === */}
      {/* Adegan 0: Pop saat ikon "?" menyembul */}
      <Sequence from={56} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/pop.wav")} volume={0.45} />
      </Sequence>
      {/* Adegan 3: Tetot (❌ coret balon pikiran) + whoosh zoom kepala */}
      <Sequence from={WUDU_INTRO_FRAMES + 467} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/tetot.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={WUDU_INTRO_FRAMES + 474} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/whoosh.wav")} volume={0.38} />
      </Sequence>
      {/* Adegan 3: Pop berurutan pada callout */}
      <Sequence from={WUDU_INTRO_FRAMES + 467 + 95} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/pop.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={WUDU_INTRO_FRAMES + 467 + 195} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/pop.wav")} volume={0.32} />
      </Sequence>
      {/* Adegan 3: Centang ✅ Termasuk Wajah */}
      <Sequence from={WUDU_INTRO_FRAMES + 467 + 275} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/centang.wav")} volume={0.48} />
      </Sequence>
      {/* Adegan 4: Whoosh saat zoom makro rambut */}
      <Sequence from={WUDU_INTRO_FRAMES + 843 + 65} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/whoosh.wav")} volume={0.35} />
      </Sequence>
      {/* Adegan 5: Tetot ❌ tidak cukup luarnya -> Centang ✅ Luar & Dalam */}
      <Sequence from={WUDU_INTRO_FRAMES + 1040} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/tetot.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={WUDU_INTRO_FRAMES + 1040 + 108} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx/centang.wav")} volume={0.48} />
      </Sequence>
      {/* Adegan 6: Bohlam CLING! */}
      <Sequence from={WUDU_INTRO_FRAMES + 1351 + 6} durationInFrames={30}>
        <Audio src={staticFile("audio/sfx/cling.wav")} volume={0.5} />
      </Sequence>

      {/* Canvas 3D */}
      <ThreeCanvas
        width={width || CANVAS.width}
        height={height || CANVAS.height}
        shadows
        camera={{ fov: 38, near: 0.1, far: 80, position: [-1.95, 1.18, 2.45] }}
      >
        <Wudu3DSceneContent />
      </ThreeCanvas>

      {/* Overlay 2D */}
      <Wudu3DOverlays />

      {/* Watermark wajib di layer paling atas */}
      <WatermarkOverlay tone="light-bg" />
    </AbsoluteFill>
  );
};

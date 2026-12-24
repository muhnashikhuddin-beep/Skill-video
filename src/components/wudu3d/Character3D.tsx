import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { WuduSpeaker } from "../../config/wuduIdzar";

export interface Character3DProps {
  speaker: WuduSpeaker;
  position: [number, number, number];
  rotationY?: number;
  active: boolean;
  turnId: number;
}

/**
 * Mengembalikan bukaan mata (0.1 = tertutup, 1 = terbuka) dengan kedipan berkala.
 */
const getBlinkScale = (frame: number, period: number, phase: number): number => {
  const t = (frame + phase) % period;
  if (t < 3) {
    return interpolate(t, [0, 3], [1, 0.12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (t < 6) {
    return interpolate(t, [3, 6], [0.12, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return 1;
};

/**
 * Karakter kartun low-poly 3D sederhana untuk Zainab & Fatimah.
 * - Kepala bulat dengan hijab sederhana warna berbeda.
 * - Badan kapsul/silinder, lengan bersendi di bahu, dan kaki sederhana.
 * - Animasi murni berbasis `useCurrentFrame()` (deterministik untuk Remotion):
 *   - Napas lembut dan kedipan mata berkala.
 *   - Head bob & gerakan tangan ringan hanya saat karakter aktif berbicara.
 *   - Zainab (giliran 1, 3, 5): menunjuk/menjelaskan dengan tenang.
 *   - Fatimah (giliran 2, 4, 6): pose berpikir/kaget kecil (2 & 4),
 *     lalu mengangguk & tangan terbuka paham di akhir (6).
 */
export const Character3D: React.FC<Character3DProps> = ({
  speaker,
  position,
  rotationY = 0,
  active,
  turnId,
}) => {
  const frame = useCurrentFrame();
  const isZainab = speaker === "zainab";

  // Palet warna lembut & selaras dengan tema kertas hangat
  const hijabMain = isZainab ? "#5B9E98" : "#C98D57";
  const hijabTrim = isZainab ? "#DCECE8" : "#EDE1D2";
  const dressMain = isZainab ? "#2E6F69" : "#9E6230";
  const shoeColor = isZainab ? "#3E5452" : "#6B4E38";
  const skinColor = "#F3DFCC";
  const hairAccent = "#4B3A2F";

  // Napas lembut
  const breathY = Math.sin(frame * 0.08 + (isZainab ? 0 : 1.7)) * 0.022;

  // Kedipan mata berkala
  const eyeScaleY = getBlinkScale(frame, isZainab ? 105 : 119, isZainab ? 18 : 62);

  // Bukaan mulut / lip-sync hanya saat aktif
  const talkWave = active
    ? 0.5 + 0.5 * Math.sin(frame * 0.44 + (isZainab ? 0 : 1.4))
    : 0;
  const mouthScaleY = active ? 0.45 + talkWave * 1.45 : 0.28;
  const mouthScaleX = active ? 0.9 + talkWave * 0.28 : 1.05;

  // Head bob & pose kepala kontekstual
  const isFatimahThinking = !isZainab && (turnId === 2 || turnId === 4);
  const isFatimahUnderstanding = !isZainab && turnId === 6;
  const isZainabExplaining = isZainab && (turnId === 3 || turnId === 5);

  const headNodX = active
    ? isFatimahUnderstanding
      ? Math.sin(frame * 0.16) * 0.13 + 0.04
      : Math.sin(frame * 0.14) * 0.065
    : 0;
  const headTiltZ = active && isFatimahThinking ? 0.12 : isFatimahThinking ? 0.05 : 0;

  // Gerakan lengan kiri/kanan kontekstual (rotasi di bahu)
  const rightArmRotX = isZainab
    ? active
      ? isZainabExplaining
        ? -0.92 + Math.sin(frame * 0.16) * 0.16
        : -0.58 + Math.sin(frame * 0.13) * 0.12
      : -0.14
    : active && isFatimahUnderstanding
      ? -0.68 + Math.sin(frame * 0.12) * 0.08
      : active && isFatimahThinking
        ? -0.95 + Math.sin(frame * 0.11) * 0.06
        : -0.16;

  const rightArmRotZ = isZainab
    ? active
      ? -0.25
      : -0.12
    : isFatimahUnderstanding
      ? -0.36
      : isFatimahThinking
        ? 0.28
        : -0.12;

  const leftArmRotX = isFatimahUnderstanding && active
    ? -0.65 + Math.sin(frame * 0.12) * 0.08
    : active
      ? -0.2 + Math.sin(frame * 0.1 + 1.2) * 0.08
      : -0.1;

  const leftArmRotZ = isFatimahUnderstanding && active ? 0.36 : 0.12;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bayangan kontak lembut di lantai */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 20]} />
        <meshBasicMaterial color="#1E293B" transparent opacity={0.14} />
      </mesh>

      {/* === KAKI & SEPATU === */}
      <mesh position={[-0.14, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.44, 10]} />
        <meshStandardMaterial color={dressMain} roughness={0.88} />
      </mesh>
      <mesh position={[0.14, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.44, 10]} />
        <meshStandardMaterial color={dressMain} roughness={0.88} />
      </mesh>
      <mesh position={[-0.14, 0.06, 0.06]} castShadow>
        <boxGeometry args={[0.15, 0.1, 0.24]} />
        <meshStandardMaterial color={shoeColor} roughness={0.85} />
      </mesh>
      <mesh position={[0.14, 0.06, 0.06]} castShadow>
        <boxGeometry args={[0.15, 0.1, 0.24]} />
        <meshStandardMaterial color={shoeColor} roughness={0.85} />
      </mesh>

      {/* === BADAN / GAMIS (kapsul/silinder halus) === */}
      <group position={[0, breathY, 0]}>
        <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.36, 0.96, 14]} />
          <meshStandardMaterial color={dressMain} roughness={0.88} metalness={0} />
        </mesh>
        {/* Bahu / dada kerudung menutup rapi */}
        <mesh position={[0, 1.24, 0]} castShadow>
          <sphereGeometry args={[0.29, 14, 12]} />
          <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.07, 0.02]} castShadow>
          <cylinderGeometry args={[0.28, 0.35, 0.36, 14]} />
          <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
        </mesh>

        {/* === LENGAN KIRI (pivot di bahu) === */}
        <group position={[-0.31, 1.24, 0]} rotation={[leftArmRotX, 0, leftArmRotZ]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.32, 6, 10]} />
            <meshStandardMaterial color={dressMain} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.44, 0]} castShadow>
            <sphereGeometry args={[0.078, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.82} />
          </mesh>
        </group>

        {/* === LENGAN KANAN (pivot di bahu — aktif menunjuk/berpikir/paham) === */}
        <group position={[0.31, 1.24, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.32, 6, 10]} />
            <meshStandardMaterial color={dressMain} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.44, 0]} castShadow>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.82} />
          </mesh>
        </group>

        {/* === KEPALA & HIJAB === */}
        <group position={[0, 1.62, 0]} rotation={[headNodX, 0, headTiltZ]}>
          {/* Volume hijab belakang/kepala */}
          <mesh position={[0, 0.03, -0.04]} castShadow>
            <sphereGeometry args={[0.315, 16, 14]} />
            <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
          </mesh>
          {/* Bingkai dalam / ciput */}
          <mesh position={[0, 0.03, 0.05]}>
            <sphereGeometry args={[0.275, 16, 14]} />
            <meshStandardMaterial color={hijabTrim} roughness={0.92} metalness={0} />
          </mesh>
          {/* Wajah bulat lembut */}
          <mesh position={[0, 0.01, 0.095]} castShadow>
            <sphereGeometry args={[0.245, 16, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.82} metalness={0} />
          </mesh>

          {/* Aksen alis */}
          <mesh position={[-0.085, 0.09, 0.305]} rotation={[0, 0, isFatimahThinking ? 0.18 : 0.04]}>
            <boxGeometry args={[0.068, 0.016, 0.015]} />
            <meshStandardMaterial color={hairAccent} roughness={0.9} />
          </mesh>
          <mesh position={[0.085, 0.09, 0.305]} rotation={[0, 0, isFatimahThinking ? -0.18 : -0.04]}>
            <boxGeometry args={[0.068, 0.016, 0.015]} />
            <meshStandardMaterial color={hairAccent} roughness={0.9} />
          </mesh>

          {/* Mata bulat dengan kedipan */}
          <mesh position={[-0.082, 0.035, 0.31]} scale={[1, eyeScaleY, 1]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color="#3B2F28" roughness={0.4} />
          </mesh>
          <mesh position={[0.082, 0.035, 0.31]} scale={[1, eyeScaleY, 1]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color="#3B2F28" roughness={0.4} />
          </mesh>

          {/* Rona pipi tipis */}
          <mesh position={[-0.135, -0.03, 0.275]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#E5AFA0" transparent opacity={0.5} roughness={0.95} />
          </mesh>
          <mesh position={[0.135, -0.03, 0.275]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#E5AFA0" transparent opacity={0.5} roughness={0.95} />
          </mesh>

          {/* Mulut (lip-sync sederhana saat aktif) */}
          <mesh
            position={[0, -0.085, 0.315]}
            scale={[mouthScaleX, mouthScaleY, 0.6]}
          >
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#B56E66" roughness={0.75} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

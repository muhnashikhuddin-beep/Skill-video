import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { WuduSpeaker } from "../../config/wuduIdzar";

export type CharacterPose =
  | "idle"
  | "intro-tuck"
  | "intro-glance"
  | "point-temple"
  | "awkward-touch"
  | "think-chin"
  | "wash-face"
  | "thumbs-up";

export interface Character3DProps {
  speaker: WuduSpeaker;
  position: [number, number, number];
  rotationY?: number;
  active: boolean;
  pose: CharacterPose;
  visible?: boolean;
}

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
 * Karakter kartun low-poly 3D ekspresif untuk Zainab (hijab sage/teal)
 * dan Fatimah (hijab krem/terakota lembut).
 */
export const Character3D: React.FC<Character3DProps> = ({
  speaker,
  position,
  rotationY = 0,
  active,
  pose,
  visible = true,
}) => {
  const frame = useCurrentFrame();
  if (!visible) return null;

  const isZainab = speaker === "zainab";

  // Palet lembut sesuai arahan: sage/teal untuk Zainab, krem/terakota untuk Fatimah
  const hijabMain = isZainab ? "#5B9E98" : "#C98D57";
  const hijabTrim = isZainab ? "#DCECE8" : "#EDE1D2";
  const dressMain = isZainab ? "#2E6F69" : "#9E6230";
  const shoeColor = isZainab ? "#3E5452" : "#6B4E38";
  const skinColor = "#F3DFCC";
  const hairAccent = "#4B3A2F";

  const breathY = Math.sin(frame * 0.08 + (isZainab ? 0 : 1.7)) * 0.022;
  const eyeScaleY = getBlinkScale(frame, isZainab ? 105 : 119, isZainab ? 18 : 62);

  // Lip-sync hanya saat aktif berbicara
  const talkWave = active
    ? 0.5 + 0.5 * Math.sin(frame * 0.44 + (isZainab ? 0 : 1.4))
    : 0;
  const mouthScaleY = active ? 0.45 + talkWave * 1.4 : 0.28;
  const mouthScaleX = active ? 0.9 + talkWave * 0.26 : 1.04;

  // Body lean & head angle per pose
  let torsoLeanX = 0;
  let headRotX = active ? Math.sin(frame * 0.14) * 0.06 : 0;
  let headRotY = 0;
  let headRotZ = 0;

  let leftArmRotX = -0.1;
  let leftArmRotZ = 0.12;
  let rightArmRotX = -0.14;
  let rightArmRotZ = -0.12;
  let showThumb = false;
  let showHairTuft = false;
  let showWaterSplash = false;

  switch (pose) {
    case "intro-tuck":
      // Fatimah menyelipkan rambut depan telinga ke belakang
      showHairTuft = true;
      headRotY = -0.25;
      headRotX = 0.08;
      rightArmRotX = -1.48 + Math.sin(frame * 0.18) * 0.12;
      rightArmRotZ = 0.42;
      leftArmRotX = -0.22;
      break;

    case "intro-glance":
      // Zainab melirik heran ke arah Fatimah
      headRotY = 0.34;
      headRotZ = -0.09;
      leftArmRotX = -0.18;
      rightArmRotX = -0.18;
      break;

    case "point-temple":
      // Zainab condong ke depan sambil menunjuk area depan telinga
      torsoLeanX = 0.09;
      headRotX = active ? Math.sin(frame * 0.14) * 0.07 + 0.04 : 0.04;
      rightArmRotX = -1.18 + Math.sin(frame * 0.16) * 0.1;
      rightArmRotZ = -0.28;
      leftArmRotX = -0.28;
      break;

    case "awkward-touch":
      // Fatimah canggung, tangan di dekat sisi kepala
      showHairTuft = true;
      headRotZ = 0.14;
      headRotY = -0.08;
      rightArmRotX = -1.35 + Math.sin(frame * 0.11) * 0.06;
      rightArmRotZ = 0.32;
      leftArmRotX = -0.35;
      leftArmRotZ = 0.18;
      break;

    case "think-chin":
      // Fatimah berpikir (tangan di dagu)
      headRotZ = 0.13;
      headRotX = -0.06 + (active ? Math.sin(frame * 0.12) * 0.04 : 0);
      rightArmRotX = -1.12;
      rightArmRotZ = 0.46;
      leftArmRotX = -0.25;
      break;

    case "wash-face":
      // Fatimah membasuh wajah dengan tenang (rambut 'idzar tidak diselipkan)
      showHairTuft = true;
      showWaterSplash = true;
      torsoLeanX = 0.14;
      headRotX = 0.18 + Math.sin(frame * 0.14) * 0.05;
      leftArmRotX = -1.32 + Math.sin(frame * 0.22) * 0.16;
      leftArmRotZ = -0.28;
      rightArmRotX = -1.32 + Math.sin(frame * 0.22 + 0.4) * 0.16;
      rightArmRotZ = 0.28;
      break;

    case "thumbs-up":
      // Zainab mengangguk sambil mengacungkan jempol
      headRotX = Math.sin(frame * 0.15) * 0.11 + 0.03;
      rightArmRotX = -0.95;
      rightArmRotZ = -0.22;
      leftArmRotX = -0.18;
      showThumb = true;
      break;

    default:
      break;
  }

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

      {/* === BADAN / GAMIS === */}
      <group position={[0, breathY, 0]} rotation={[torsoLeanX, 0, 0]}>
        <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.25, 0.36, 0.96, 14]} />
          <meshStandardMaterial color={dressMain} roughness={0.88} metalness={0} />
        </mesh>
        <mesh position={[0, 1.24, 0]} castShadow>
          <sphereGeometry args={[0.29, 14, 12]} />
          <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.07, 0.02]} castShadow>
          <cylinderGeometry args={[0.28, 0.35, 0.36, 14]} />
          <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
        </mesh>

        {/* === LENGAN KIRI === */}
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

        {/* === LENGAN KANAN === */}
        <group position={[0.31, 1.24, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.32, 6, 10]} />
            <meshStandardMaterial color={dressMain} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.44, 0]} castShadow>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.82} />
          </mesh>
          {/* Jempol teracung saat pose thumbs-up */}
          {showThumb && (
            <mesh position={[0, -0.34, 0.06]} rotation={[0.2, 0, 0]}>
              <capsuleGeometry args={[0.028, 0.085, 5, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.8} />
            </mesh>
          )}
        </group>

        {/* === KEPALA & HIJAB === */}
        <group position={[0, 1.62, 0]} rotation={[headRotX, headRotY, headRotZ]}>
          <mesh position={[0, 0.03, -0.04]} castShadow>
            <sphereGeometry args={[0.315, 16, 14]} />
            <meshStandardMaterial color={hijabMain} roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[0, 0.03, 0.05]}>
            <sphereGeometry args={[0.275, 16, 14]} />
            <meshStandardMaterial color={hijabTrim} roughness={0.92} metalness={0} />
          </mesh>
          <mesh position={[0, 0.01, 0.095]} castShadow>
            <sphereGeometry args={[0.245, 16, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.82} metalness={0} />
          </mesh>

          {/* Helai kecil rambut ati-ati ('idzar) terlihat di sisi wajah Fatimah */}
          {showHairTuft && (
            <group position={[0.21, -0.02, 0.14]} rotation={[0, 0.35, -0.08]}>
              <mesh position={[-0.012, 0, 0]}>
                <cylinderGeometry args={[0.011, 0.008, 0.14, 6]} />
                <meshStandardMaterial color={hairAccent} roughness={0.9} />
              </mesh>
              <mesh position={[0.012, -0.01, 0]}>
                <cylinderGeometry args={[0.01, 0.008, 0.13, 6]} />
                <meshStandardMaterial color="#6B5546" roughness={0.9} />
              </mesh>
            </group>
          )}

          {/* Percikan partikel air lembut saat Fatimah membasuh wajah */}
          {showWaterSplash &&
            [0, 1, 2, 3].map((idx) => {
              const t = (frame * 0.09 + idx * 0.25) % 1;
              return (
                <mesh
                  key={idx}
                  position={[
                    (idx - 1.5) * 0.1,
                    0.06 - t * 0.28,
                    0.34 + Math.sin(t * Math.PI) * 0.08,
                  ]}
                >
                  <sphereGeometry args={[0.024 * (1 - t * 0.4), 7, 7]} />
                  <meshStandardMaterial
                    color="#7DD3FC"
                    transparent
                    opacity={0.82 * (1 - t)}
                    roughness={0.18}
                  />
                </mesh>
              );
            })}

          {/* Alis ekspresif */}
          <mesh
            position={[-0.085, 0.09, 0.305]}
            rotation={[
              0,
              0,
              pose === "intro-glance" || pose === "think-chin" ? 0.2 : 0.04,
            ]}
          >
            <boxGeometry args={[0.068, 0.016, 0.015]} />
            <meshStandardMaterial color={hairAccent} roughness={0.9} />
          </mesh>
          <mesh
            position={[0.085, 0.09, 0.305]}
            rotation={[
              0,
              0,
              pose === "intro-glance" || pose === "think-chin" ? -0.14 : -0.04,
            ]}
          >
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
            <meshStandardMaterial color="#E5AFA0" transparent opacity={0.48} roughness={0.95} />
          </mesh>
          <mesh position={[0.135, -0.03, 0.275]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#E5AFA0" transparent opacity={0.48} roughness={0.95} />
          </mesh>

          {/* Mulut (lip-sync saat aktif) */}
          <mesh position={[0, -0.085, 0.315]} scale={[mouthScaleX, mouthScaleY, 0.6]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#B56E66" roughness={0.75} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

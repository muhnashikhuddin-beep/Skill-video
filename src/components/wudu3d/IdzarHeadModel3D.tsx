import React from "react";
import { useCurrentFrame } from "remotion";

export interface IdzarHeadModel3DProps {
  position?: [number, number, number];
  visible: boolean;
  mode: "neutral" | "idzar" | "white-area" | "depth" | "summary";
}

/**
 * Model diagram kepala/wajah samping 3D minimalis (ditampilkan di antara
 * Zainab & Fatimah saat penjelasan hukum الْعِذَارُ pada giliran 3 & 5):
 * - Daun telinga jelas (helix torus, concha, dan lobus).
 * - Rambut halus الْعِذَارُ di depan telinga (susunan silinder tipis rapi).
 * - Area putih yang kontras di antara 'idzar dan telinga.
 * - Garis batas wajah berupa rangkaian titik teal halus.
 */
export const IdzarHeadModel3D: React.FC<IdzarHeadModel3DProps> = ({
  position = [0, 1.55, -0.75],
  visible,
  mode,
}) => {
  const frame = useCurrentFrame();

  if (!visible) {
    return null;
  }

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);
  const showWhiteArea = mode === "white-area" || mode === "depth" || mode === "summary";
  const showDepth = mode === "depth" || mode === "summary";
  const gentleFloat = Math.sin(frame * 0.06) * 0.035;

  // Helaian silinder tipis untuk rambut 'idzar (bukan balok kaku!)
  const hairStrands = [-0.055, -0.028, 0, 0.028, 0.055];

  // Titik garis batas wajah (arc dari pelipis turun ke rahang)
  const boundaryDots: Array<[number, number, number]> = [
    [-0.14, 0.52, 0.54],
    [-0.08, 0.36, 0.6],
    [-0.05, 0.18, 0.62],
    [-0.05, 0.0, 0.62],
    [-0.06, -0.18, 0.6],
    [-0.1, -0.34, 0.55],
    [-0.16, -0.48, 0.46],
  ];

  return (
    <group position={[position[0], position[1] + gentleFloat, position[2]]}>
      {/* Dudukan ring tipis dekoratif di belakang model */}
      <mesh position={[0, 0, -0.35]}>
        <torusGeometry args={[1.12, 0.018, 8, 40]} />
        <meshStandardMaterial color="#CBD5E1" transparent opacity={0.55} roughness={0.85} />
      </mesh>

      {/* Model kepala samping menghadap sedikit ke kiri (z = depan telinga/sisi wajah) */}
      <group rotation={[0, -0.18, 0]}>
        {/* Leher */}
        <mesh position={[0, -0.78, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.32, 0.58, 16]} />
          <meshStandardMaterial color="#F2DEC9" roughness={0.86} />
        </mesh>

        {/* Kepala utama */}
        <mesh position={[-0.05, 0.08, 0]} scale={[0.92, 1.08, 0.9]} castShadow>
          <sphereGeometry args={[0.7, 24, 20]} />
          <meshStandardMaterial color="#F4E2D0" roughness={0.84} metalness={0} />
        </mesh>

        {/* Hijab penutup belakang kepala (kontras kalem dengan kulit) */}
        <mesh position={[0.14, 0.18, -0.12]} scale={[0.95, 1.04, 0.92]}>
          <sphereGeometry args={[0.66, 20, 18]} />
          <meshStandardMaterial color="#C9DDD9" roughness={0.92} metalness={0} />
        </mesh>

        {/* Siluet hidung halus di sisi kiri (menunjukkan arah wajah ke kiri) */}
        <mesh position={[-0.68, 0.06, 0.08]} rotation={[0, 0, 0.45]}>
          <coneGeometry args={[0.1, 0.24, 10]} />
          <meshStandardMaterial color="#F2DEC9" roughness={0.85} />
        </mesh>

        {/* Alis & mata tenang samping */}
        <mesh position={[-0.46, 0.26, 0.46]} rotation={[0, -0.5, 0.06]}>
          <boxGeometry args={[0.16, 0.03, 0.02]} />
          <meshStandardMaterial color="#6B5546" roughness={0.9} />
        </mesh>
        <mesh position={[-0.44, 0.16, 0.48]} rotation={[0, -0.5, 0]}>
          <boxGeometry args={[0.12, 0.022, 0.02]} />
          <meshStandardMaterial color="#6B5546" roughness={0.9} />
        </mesh>

        {/* === AREA PUTIH (kontras jelas di antara 'idzar dan daun telinga) === */}
        <mesh position={[0.13, 0.05, 0.56]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.14, 0.46, 0.05]} />
          <meshStandardMaterial
            color={showWhiteArea ? "#E0F2FE" : "#FFFDF8"}
            emissive={showWhiteArea ? "#38BDF8" : "#000000"}
            emissiveIntensity={showWhiteArea ? 0.22 + pulse * 0.18 : 0}
            roughness={0.8}
          />
        </mesh>

        {/* === RAMBUT الْعِذَارُ (helaian silinder tipis rapi tepat di depan area putih) === */}
        <group position={[-0.01, 0.05, 0.59]} rotation={[0, 0.08, 0]}>
          {/* Pita highlight lembut di belakang helaian rambut */}
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[0.17, 0.48, 0.02]} />
            <meshStandardMaterial
              color="#99F6E4"
              transparent
              opacity={0.42 + pulse * 0.22}
              roughness={0.85}
            />
          </mesh>
          {hairStrands.map((offsetX, idx) => (
            <mesh
              key={idx}
              position={[offsetX, 0, 0.015]}
              rotation={[0, 0, idx % 2 === 0 ? 0.04 : -0.03]}
            >
              <cylinderGeometry args={[0.013, 0.011, 0.46, 8]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#4B3A2F" : "#6B5546"}
                roughness={0.9}
              />
            </mesh>
          ))}
        </group>

        {/* === DAUN TELINGA (jelas & mudah dikenali) === */}
        <group position={[0.29, 0.05, 0.5]} rotation={[0, 0.35, -0.08]}>
          {/* Cekungan dalam telinga (concha) */}
          <mesh position={[0, 0, -0.015]} scale={[0.72, 1.05, 0.5]}>
            <sphereGeometry args={[0.18, 16, 14]} />
            <meshStandardMaterial color="#DFC1A6" roughness={0.88} />
          </mesh>
          {/* Lingkar luar daun telinga (helix) */}
          <mesh scale={[0.78, 1.12, 0.85]}>
            <torusGeometry args={[0.17, 0.048, 10, 20, Math.PI * 1.65]} />
            <meshStandardMaterial color="#F2DEC9" roughness={0.84} />
          </mesh>
          {/* Cuping bawah (lobus) */}
          <mesh position={[0.02, -0.17, 0.01]}>
            <sphereGeometry args={[0.072, 12, 10]} />
            <meshStandardMaterial color="#F2DEC9" roughness={0.84} />
          </mesh>
        </group>

        {/* === GARIS BATAS WAJAH (rangkaian titik teal lembut) === */}
        {boundaryDots.map(([dx, dy, dz], i) => (
          <mesh key={i} position={[dx, dy, dz]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial
              color="#0F766E"
              emissive="#14B8A6"
              emissiveIntensity={0.25}
              roughness={0.6}
            />
          </mesh>
        ))}

        {/* === PARTIKEL AIR TEMBUS LUAR & DALAM (zhahir & bathin pada giliran 5) === */}
        {showDepth &&
          [-0.12, 0.05, 0.22].map((dy, idx) => {
            const slideZ = Math.sin(frame * 0.22 + idx * 1.2) * 0.045;
            return (
              <mesh key={idx} position={[-0.01, dy, 0.65 + slideZ]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0284C7"
                  emissiveIntensity={0.35}
                  roughness={0.18}
                />
              </mesh>
            );
          })}
      </group>
    </group>
  );
};

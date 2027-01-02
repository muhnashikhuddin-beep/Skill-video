import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface IdzarHeadModel3DProps {
  position?: [number, number, number];
  visible: boolean;
  /** Frame relatif sejak Adegan 3 dimulai (untuk urutan sorot anatomi) */
  localFrame: number;
}

/**
 * Model kepala 3D profil samping untuk Adegan 3 ("Bedah" Batas Kepala vs Wajah / 'Idzar):
 * - Menampilkan **Kepala (Rambut Kepala)** di bagian atas/belakang kepala secara jelas
 *   beserta garis batas sejajar puncak telinga, sehingga penonton langsung paham
 *   perbedaan antara rambut kepala (diusap) dan rambut 'idzar (dibasuh).
 * - Sorotan berurutan mengikuti ucapan Zainab:
 *   1. Kepala / Rambut Kepala (batas atas, cukup diusap) & Daun Telinga (patokan)
 *   2. Helai rambut halus الْعِذَارُ (sejajar daun telinga)
 *   3. Area Putih kontras di antara rambut & telinga
 *   4. Garis batas hijau melingkari 'idzar + area putih ("Termasuk Wajah")
 */
export const IdzarHeadModel3D: React.FC<IdzarHeadModel3DProps> = ({
  position = [0, 1.92, -0.3],
  visible,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  if (!visible) return null;

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.18);
  // Rotasi lembut agar kepala, 'idzar, dan daun telinga terlihat jelas dari sudut samping-depan
  const gentleTurn = Math.sin(localFrame * 0.025) * 0.2 - 0.14;

  const highlightKepala = localFrame >= 8;
  const highlightEar = localFrame >= 12;
  const highlightIdzar = localFrame >= 95;
  const highlightWhite = localFrame >= 195;
  const showGreenRing = localFrame >= 275;

  const ringProgress = interpolate(localFrame, [275, 300], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const hairStrands = [-0.06, -0.03, 0, 0.03, 0.06];

  return (
    <group position={position}>
      {/* Latar piringan fokus minimalis agar kontras dengan panggung yang meredup */}
      <mesh position={[0, 0, -0.65]}>
        <circleGeometry args={[1.42, 36]} />
        <meshBasicMaterial color="#F8F6F1" transparent opacity={0.18} />
      </mesh>
      <mesh position={[0, 0, -0.6]}>
        <torusGeometry args={[1.26, 0.015, 8, 44]} />
        <meshStandardMaterial color="#CBD5E1" transparent opacity={0.5} roughness={0.85} />
      </mesh>

      {/* Kepala 3D berputar perlahan */}
      <group rotation={[0, gentleTurn, 0]}>
        {/* Leher */}
        <mesh position={[0, -0.82, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.34, 0.62, 16]} />
          <meshStandardMaterial color="#F2DEC9" roughness={0.85} />
        </mesh>

        {/* Kepala utama (siluet wajah & kepala) */}
        <mesh position={[-0.06, 0.08, 0]} scale={[0.92, 1.08, 0.9]} castShadow>
          <sphereGeometry args={[0.72, 24, 20]} />
          <meshStandardMaterial color="#F4E2D0" roughness={0.84} metalness={0} />
        </mesh>

        {/* === 1A. KEPALA / RAMBUT KEPALA (di atas garis batas kepala & belakang kepala) === */}
        <group>
          {/* Mahkota rambut kepala bagian atas */}
          <mesh
            position={[0.04, 0.36, -0.04]}
            scale={[0.96, 0.86, 0.95]}
            castShadow
          >
            <sphereGeometry args={[0.68, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
            <meshStandardMaterial
              color="#4B3A2F"
              emissive={highlightKepala && !highlightIdzar ? "#6366F1" : "#000000"}
              emissiveIntensity={highlightKepala && !highlightIdzar ? 0.16 + pulse * 0.12 : 0}
              roughness={0.88}
              metalness={0}
            />
          </mesh>
          {/* Bagian belakang rambut kepala (turun hingga belakang telinga) */}
          <mesh
            position={[0.22, 0.12, -0.14]}
            scale={[0.88, 0.98, 0.86]}
            castShadow
          >
            <sphereGeometry args={[0.62, 20, 16, -Math.PI * 0.45, Math.PI * 1.15, 0.15, Math.PI * 0.72]} />
            <meshStandardMaterial
              color="#3F3026"
              emissive={highlightKepala && !highlightIdzar ? "#6366F1" : "#000000"}
              emissiveIntensity={highlightKepala && !highlightIdzar ? 0.14 + pulse * 0.1 : 0}
              roughness={0.9}
              metalness={0}
            />
          </mesh>
        </group>

        {/* === GARIS BATAS PEMISAH KEPALA (ATAS) & WAJAH/'IDZAR (BAWAH) === */}
        <mesh position={[-0.02, 0.3, 0.04]} rotation={[Math.PI / 2, 0, 0]} scale={[0.94, 0.92, 1]}>
          <torusGeometry args={[0.68, 0.016, 8, 32, Math.PI * 0.82]} />
          <meshStandardMaterial
            color="#6366F1"
            emissive="#4F46E5"
            emissiveIntensity={0.45}
            roughness={0.45}
          />
        </mesh>

        {/* Siluet hidung di sisi kiri (menunjukkan arah hadap wajah) */}
        <mesh position={[-0.7, 0.06, 0.08]} rotation={[0, 0, 0.45]}>
          <coneGeometry args={[0.105, 0.25, 10]} />
          <meshStandardMaterial color="#F2DEC9" roughness={0.85} />
        </mesh>

        {/* Alis & mata tenang */}
        <mesh position={[-0.48, 0.27, 0.46]} rotation={[0, -0.5, 0.06]}>
          <boxGeometry args={[0.16, 0.032, 0.02]} />
          <meshStandardMaterial color="#6B5546" roughness={0.9} />
        </mesh>
        <mesh position={[-0.45, 0.16, 0.49]} rotation={[0, -0.5, 0]}>
          <boxGeometry args={[0.13, 0.024, 0.02]} />
          <meshStandardMaterial color="#6B5546" roughness={0.9} />
        </mesh>

        {/* === 3. AREA PUTIH (kontras jelas di antara rambut & telinga, bebas clipping) === */}
        <mesh position={[0.15, 0.04, 0.625]} rotation={[0, 0.26, 0]}>
          <boxGeometry args={[0.15, 0.46, 0.05]} />
          <meshStandardMaterial
            color={highlightWhite ? "#E0F2FE" : "#FFFDF8"}
            emissive={highlightWhite ? "#38BDF8" : "#000000"}
            emissiveIntensity={highlightWhite ? 0.28 + pulse * 0.2 : 0}
            roughness={0.78}
          />
        </mesh>

        {/* === 2. RAMBUT الْعِذَارُ (helaian silinder tipis rapi di bawah batas kepala, sejajar telinga) === */}
        <group position={[-0.02, 0.04, 0.645]} rotation={[0, 0.06, 0]}>
          <mesh position={[0, 0, -0.015]}>
            <boxGeometry args={[0.18, 0.48, 0.02]} />
            <meshStandardMaterial
              color="#99F6E4"
              transparent
              opacity={highlightIdzar ? 0.48 + pulse * 0.24 : 0.22}
              roughness={0.85}
            />
          </mesh>
          {hairStrands.map((offsetX, idx) => (
            <mesh
              key={idx}
              position={[offsetX, 0, 0.016]}
              rotation={[0, 0, idx % 2 === 0 ? 0.04 : -0.03]}
            >
              <cylinderGeometry args={[0.013, 0.011, 0.46, 8]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#4B3A2F" : "#6B5546"}
                roughness={0.88}
              />
            </mesh>
          ))}
        </group>

        {/* === 1B. DAUN TELINGA (jelas sebagai patokan) === */}
        <group position={[0.31, 0.04, 0.5]} rotation={[0, 0.36, -0.08]}>
          <mesh position={[0, 0, -0.015]} scale={[0.76, 1.1, 0.52]}>
            <sphereGeometry args={[0.19, 16, 14]} />
            <meshStandardMaterial
              color={highlightEar ? "#EED1B4" : "#DFC1A6"}
              emissive={highlightEar && !highlightIdzar ? "#F59E0B" : "#000000"}
              emissiveIntensity={highlightEar && !highlightIdzar ? 0.22 + pulse * 0.15 : 0}
              roughness={0.86}
            />
          </mesh>
          <mesh scale={[0.82, 1.16, 0.88]}>
            <torusGeometry args={[0.18, 0.052, 10, 22, Math.PI * 1.65]} />
            <meshStandardMaterial
              color="#F4E2D0"
              emissive={highlightEar && !highlightIdzar ? "#F59E0B" : "#000000"}
              emissiveIntensity={highlightEar && !highlightIdzar ? 0.18 : 0}
              roughness={0.82}
            />
          </mesh>
          <mesh position={[0.02, -0.19, 0.01]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshStandardMaterial color="#F2DEC9" roughness={0.84} />
          </mesh>
        </group>

        {/* === 4. GARIS BATAS HIJAU MELINGKARI 'IDZAR + AREA PUTIH ("Termasuk Wajah") === */}
        {showGreenRing && (
          <mesh
            position={[0.07, 0.04, 0.66]}
            rotation={[0, 0.14, 0]}
            scale={[0.88 * ringProgress + 0.12, 1.16 * ringProgress + 0.12, 1]}
          >
            <torusGeometry args={[0.31, 0.024, 10, 32]} />
            <meshStandardMaterial
              color="#10B981"
              emissive="#059669"
              emissiveIntensity={0.4 + pulse * 0.2}
              roughness={0.4}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};

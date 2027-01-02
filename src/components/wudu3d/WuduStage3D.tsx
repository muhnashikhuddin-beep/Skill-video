import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { WUDU_TOTAL_FRAMES } from "../../config/wuduIdzar";

/**
 * Suasana tempat wudu & serambi masjid low-poly 3D:
 * - Lantai keramik marmer masjid dengan aksen lis hijau zamrud/teal.
 * - Serambi masjid dengan pilar, 3 lengkungan Islami, lampu gantung fanoos,
 *   ornamen bintang 8 (Rub el Hizb), dan pintu kayu ruang utama masjid.
 * - Kubah masjid hijau-teal dengan bulan sabit keemasan serta menara di latar belakang.
 * - Deretan keran wudu masjid berkeramik & saluran parit wudu (posisi keran utama
 *   dipertahankan di [-1.94, 0.9, 0.4] agar sinkron dengan kamera intro).
 */
export const WuduStage3D: React.FC = () => {
  const frame = useCurrentFrame();

  // Aliran air kuat saat intro, lembut selama dialog
  const waterIntensity = interpolate(frame, [0, 82, 140], [1, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gerakan riak air di permukaan saluran/baskom wudu
  const rippleProgress = (frame % 28) / 28;
  const rippleScale = 0.4 + rippleProgress * 1.15;
  const rippleOpacity = (1 - rippleProgress) * 0.65 * waterIntensity;

  // Warna lantai keramik marmer masjid berselang-seling hangat
  const tiles: Array<{ x: number; z: number; alt: boolean }> = [];
  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -4; gz <= 4; gz++) {
      tiles.push({
        x: gx * 1.15,
        z: gz * 1.15,
        alt: (gx + gz) % 2 === 0,
      });
    }
  }

  return (
    <group>
      {/* === LANTAI KERAMIK MARMER MASJID === */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[14, 0.12, 14]} />
        <meshStandardMaterial color="#E6E1D6" roughness={0.85} metalness={0.02} />
      </mesh>
      {tiles.map((tile, i) => (
        <mesh
          key={i}
          position={[tile.x, 0.005, tile.z]}
          receiveShadow
        >
          <boxGeometry args={[1.1, 0.02, 1.1]} />
          <meshStandardMaterial
            color={tile.alt ? "#F2EDE3" : "#E5DEC9"}
            roughness={0.78}
            metalness={0.02}
          />
        </mesh>
      ))}

      {/* Garis pembatas suci / batas tempat wudu dengan serambi masjid */}
      <mesh position={[0, 0.018, -1.65]} receiveShadow>
        <boxGeometry args={[9.5, 0.018, 0.16]} />
        <meshStandardMaterial color="#0F766E" roughness={0.75} metalness={0.05} />
      </mesh>

      {/* === KUBAH & MENARA MASJID DI LATAR BELAKANG === */}
      <group position={[0, 0, -4.4]}>
        {/* Drum / dudukan kubah */}
        <mesh position={[0.2, 2.95, 0]}>
          <cylinderGeometry args={[1.35, 1.45, 0.65, 20]} />
          <meshStandardMaterial color="#EFE8DA" roughness={0.88} />
        </mesh>
        {/* Lis teal pada drum kubah */}
        <mesh position={[0.2, 3.24, 0]}>
          <cylinderGeometry args={[1.4, 1.4, 0.14, 20]} />
          <meshStandardMaterial color="#0F766E" roughness={0.7} />
        </mesh>
        {/* Kubah utama masjid */}
        <mesh position={[0.2, 3.3, 0]} scale={[1, 1.06, 1]}>
          <sphereGeometry args={[1.32, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color="#115E59" roughness={0.52} metalness={0.12} />
        </mesh>
        {/* Puncak / mahkota emas & bulan sabit */}
        <mesh position={[0.2, 4.74, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 0.36, 10]} />
          <meshStandardMaterial color="#D97706" roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0.2, 4.98, 0]} rotation={[0, 0, -0.35]}>
          <torusGeometry args={[0.13, 0.025, 8, 20, Math.PI * 1.45]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.3} metalness={0.7} />
        </mesh>

        {/* Menara masjid di sisi kiri belakang */}
        <group position={[-2.1, 0, -0.2]}>
          <mesh position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.32, 0.4, 4.2, 8]} />
            <meshStandardMaterial color="#F1EAE0" roughness={0.88} />
          </mesh>
          {/* Balkon menara */}
          <mesh position={[0, 3.65, 0]}>
            <cylinderGeometry args={[0.46, 0.38, 0.2, 8]} />
            <meshStandardMaterial color="#0F766E" roughness={0.75} />
          </mesh>
          {/* Kubah kecil menara */}
          <mesh position={[0, 4.28, 0]}>
            <coneGeometry args={[0.34, 0.78, 8]} />
            <meshStandardMaterial color="#115E59" roughness={0.55} metalness={0.12} />
          </mesh>
          <mesh position={[0, 4.76, 0]}>
            <cylinderGeometry args={[0.02, 0.03, 0.24, 8]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      </group>

      {/* === DINDING SERAMBI MASJID & LENGKUNGAN ISLAMI === */}
      <group position={[0, 0, -2.9]}>
        {/* Dinding utama serambi (cukup rendah agar kubah & menara tampak di atasnya) */}
        <mesh position={[0, 1.5, 0]} receiveShadow>
          <boxGeometry args={[12.5, 3.0, 0.36]} />
          <meshStandardMaterial color="#F6F1E7" roughness={0.92} metalness={0} />
        </mesh>
        {/* Plint marmer bawah dinding */}
        <mesh position={[0, 0.22, 0.2]} receiveShadow>
          <boxGeometry args={[12.5, 0.44, 0.12]} />
          <meshStandardMaterial color="#CFC6B6" roughness={0.85} metalness={0} />
        </mesh>
        {/* Lis mahkota atas serambi masjid (aksen hijau teal) */}
        <mesh position={[0, 2.98, 0.14]}>
          <boxGeometry args={[12.5, 0.2, 0.48]} />
          <meshStandardMaterial color="#0F766E" roughness={0.78} metalness={0.05} />
        </mesh>
        <mesh position={[0, 2.84, 0.18]}>
          <boxGeometry args={[12.5, 0.07, 0.42]} />
          <meshStandardMaterial color="#D97706" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Pilar Serambi Masjid */}
        {[-3.3, -1.35, 1.35, 3.3].map((px, idx) => (
          <group key={idx} position={[px, 0, 0.26]}>
            <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.42, 0.32, 0.42]} />
              <meshStandardMaterial color="#D5CCB9" roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.52, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.3, 2.45, 0.3]} />
              <meshStandardMaterial color="#EDE6D8" roughness={0.88} />
            </mesh>
            <mesh position={[0, 2.74, 0]}>
              <boxGeometry args={[0.42, 0.2, 0.42]} />
              <meshStandardMaterial color="#0F766E" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Lengkungan Tengah Masjid (Mihrab / Relung Serambi Utama) */}
        <mesh position={[0, 1.15, 0.19]}>
          <boxGeometry args={[2.35, 1.65, 0.06]} />
          <meshStandardMaterial color="#D9EAE6" roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.98, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.175, 1.175, 0.06, 24, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#D9EAE6" roughness={0.9} metalness={0} />
        </mesh>
        {/* Bingkai emas tipis di atas lengkungan tengah */}
        <mesh position={[0, 1.98, 0.225]}>
          <torusGeometry args={[1.18, 0.035, 8, 28, Math.PI]} />
          <meshStandardMaterial color="#D97706" roughness={0.45} metalness={0.45} />
        </mesh>

        {/* Ornamen Bintang 8 (Rub el Hizb) di tengah relung (tidak bertabrakan dengan judul) */}
        <group position={[0, 2.1, 0.24]}>
          <mesh>
            <boxGeometry args={[0.32, 0.32, 0.03]} />
            <meshStandardMaterial color="#0F766E" roughness={0.65} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.32, 0.32, 0.03]} />
            <meshStandardMaterial color="#0F766E" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <circleGeometry args={[0.085, 16]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>

        {/* Lampu Gantung Masjid (Fanoos) di tengah & sisi */}
        {[0, -2.32, 2.32].map((lx, idx) => (
          <group key={idx} position={[lx, idx === 0 ? 2.58 : 2.42, 0.42]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
              <meshStandardMaterial color="#78716C" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <octahedronGeometry args={[idx === 0 ? 0.13 : 0.1, 0]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F59E0B"
                emissiveIntensity={0.65}
                roughness={0.3}
              />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <coneGeometry args={[0.055, 0.08, 6]} />
              <meshStandardMaterial color="#B45309" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* Pintu Kayu Ruang Utama Masjid di lengkungan kanan */}
        <group position={[2.32, 0, 0.2]}>
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[1.45, 2.15, 0.08]} />
            <meshStandardMaterial color="#7C4D2B" roughness={0.82} />
          </mesh>
          <mesh position={[0, 2.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.725, 0.725, 0.08, 20, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#7C4D2B" roughness={0.82} />
          </mesh>
          {/* Garis tengah daun pintu & panel geometris */}
          <mesh position={[0, 1.3, 0.045]}>
            <boxGeometry args={[0.04, 2.1, 0.02]} />
            <meshStandardMaterial color="#5C361B" roughness={0.85} />
          </mesh>
          <mesh position={[-0.32, 1.35, 0.045]}>
            <boxGeometry args={[0.42, 1.3, 0.02]} />
            <meshStandardMaterial color="#966038" roughness={0.82} />
          </mesh>
          <mesh position={[0.32, 1.35, 0.045]}>
            <boxGeometry args={[0.42, 1.3, 0.02]} />
            <meshStandardMaterial color="#966038" roughness={0.82} />
          </mesh>
        </group>

        {/* Karpet / Sajadah hijau masjid terlihat di depan ambang pintu */}
        <mesh position={[2.32, 0.02, 0.85]} receiveShadow>
          <boxGeometry args={[1.55, 0.02, 0.95]} />
          <meshStandardMaterial color="#0F766E" roughness={0.95} />
        </mesh>

        {/* Tanaman pot rapi di serambi kiri */}
        <group position={[-2.32, 0, 0.55]}>
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.18, 0.52, 8]} />
            <meshStandardMaterial color="#C88D6B" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 0.74, 0]} castShadow>
            <icosahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#5E8E79" roughness={0.88} flatShading />
          </mesh>
        </group>
      </group>

      {/* === TEMPAT WUDU MASJID: DERETAN KERAN BERKERAMIK & PARIT AIR (sisi kiri depan) === */}
      <group position={[-2.15, 0, 0.4]}>
        {/* Dinding keran wudu masjid */}
        <mesh position={[-0.28, 0.62, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.24, 1.55]} />
          <meshStandardMaterial color="#DCE6E3" roughness={0.82} metalness={0} />
        </mesh>
        {/* List atas dinding keran */}
        <mesh position={[-0.28, 1.26, -0.35]} castShadow>
          <boxGeometry args={[0.28, 0.08, 1.6]} />
          <meshStandardMaterial color="#0F766E" roughness={0.75} />
        </mesh>

        {/* Keran Utama (moncong tepat di x_rel=0.21, y=0.90, z=0 -> world [-1.94, 0.90, 0.40]) */}
        <mesh position={[0.02, 0.96, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0.21, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.12, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0.02, 1.04, 0]} castShadow>
          <boxGeometry args={[0.16, 0.04, 0.06]} />
          <meshStandardMaterial color="#0284C7" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Keran Kedua (berjajar khas tempat wudu masjid) */}
        <mesh position={[0.02, 0.96, -0.76]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0.21, 0.9, -0.76]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.12, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0.02, 1.04, -0.76]} castShadow>
          <boxGeometry args={[0.16, 0.04, 0.06]} />
          <meshStandardMaterial color="#0284C7" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Saluran / Bak penampung air wudu masjid berkeramik */}
        <mesh position={[0.21, 0.16, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.32, 1.5]} />
          <meshStandardMaterial color="#D5CFC2" roughness={0.85} />
        </mesh>
        {/* Permukaan air dalam saluran/bak wudu */}
        <mesh position={[0.21, 0.33, -0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.56, 1.38]} />
          <meshStandardMaterial
            color="#7DD3FC"
            roughness={0.18}
            metalness={0.05}
            transparent
            opacity={0.82}
          />
        </mesh>
        {/* Riak cincin air mengembang di bawah keran utama */}
        <mesh
          position={[0.21, 0.342, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[rippleScale, rippleScale, 1]}
        >
          <ringGeometry args={[0.08, 0.105, 18]} />
          <meshBasicMaterial
            color="#FFFFFF"
            transparent
            opacity={rippleOpacity}
          />
        </mesh>

        {/* Aliran & partikel tetesan air jatuh dari keran utama */}
        <mesh position={[0.21, 0.61, 0]}>
          <cylinderGeometry args={[0.018 * waterIntensity + 0.004, 0.024 * waterIntensity + 0.004, 0.48, 8]} />
          <meshStandardMaterial
            color="#38BDF8"
            transparent
            opacity={0.62 * waterIntensity}
            roughness={0.15}
          />
        </mesh>
        {[0, 1, 2, 3, 4].map((idx) => {
          const dropT = ((frame * 0.065 + idx * 0.2) % 1);
          const dy = 0.84 - dropT * 0.48;
          const dx = Math.sin(idx * 2.1 + frame * 0.1) * 0.03;
          const dz = Math.cos(idx * 1.7 + frame * 0.1) * 0.03;
          const size = (0.024 + (idx % 2) * 0.01) * waterIntensity;
          return (
            <mesh key={idx} position={[0.21 + dx, dy, dz]}>
              <sphereGeometry args={[Math.max(0.001, size), 7, 7]} />
              <meshStandardMaterial
                color="#BAE6FD"
                transparent
                opacity={0.85 * waterIntensity}
                roughness={0.12}
              />
            </mesh>
          );
        })}
      </group>

      {/* Keset / pijakan kaki wudu bersih di bawah karakter */}
      <mesh position={[0.2, 0.018, 0.3]} receiveShadow>
        <boxGeometry args={[3.4, 0.018, 1.8]} />
        <meshStandardMaterial color="#DFE6E3" roughness={0.92} metalness={0} />
      </mesh>

      {/* Latar luar serambi masjid */}
      <mesh position={[0, -0.08, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[28, 24]} />
        <meshStandardMaterial
          color={frame > WUDU_TOTAL_FRAMES * 0.72 ? "#E8DFCE" : "#DCE5E1"}
          roughness={1}
          metalness={0}
        />
      </mesh>
    </group>
  );
};

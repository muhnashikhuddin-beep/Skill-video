import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { WUDU_TOTAL_FRAMES } from "../../config/wuduIdzar";

/**
 * Suasana tempat wudu low-poly 3D minimalis:
 * - Lantai keramik/batu kalem berselang-seling.
 * - Dinding taman bersih dengan lengkungan arsitektur sederhana & tanaman low-poly.
 * - Keran air 3D sederhana dengan baskom batu dan partikel tetesan air
 *   yang mengalir deras di intro (frame 0–90), lalu melambat lembut.
 */
export const WuduStage3D: React.FC = () => {
  const frame = useCurrentFrame();

  // Aliran air kuat saat intro, lembut selama dialog
  const waterIntensity = interpolate(frame, [0, 82, 140], [1, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gerakan riak air di permukaan baskom
  const rippleProgress = (frame % 28) / 28;
  const rippleScale = 0.4 + rippleProgress * 1.15;
  const rippleOpacity = (1 - rippleProgress) * 0.65 * waterIntensity;

  // Warna lantai keramik berselang-seling hangat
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
      {/* === LANTAI KERAMIK / BATU KALEM === */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[14, 0.12, 14]} />
        <meshStandardMaterial color="#E6DFD3" roughness={0.92} metalness={0} />
      </mesh>
      {tiles.map((tile, i) => (
        <mesh
          key={i}
          position={[tile.x, 0.005, tile.z]}
          receiveShadow
        >
          <boxGeometry args={[1.1, 0.02, 1.1]} />
          <meshStandardMaterial
            color={tile.alt ? "#EDE7DC" : "#E1D9CB"}
            roughness={0.9}
            metalness={0}
          />
        </mesh>
      ))}

      {/* === DINDING BELAKANG & LENGKUNGAN TAMAN === */}
      <group position={[0, 0, -2.9]}>
        {/* Dinding utama */}
        <mesh position={[0, 2.1, 0]} receiveShadow>
          <boxGeometry args={[12.5, 4.2, 0.36]} />
          <meshStandardMaterial color="#F5EFE6" roughness={0.95} metalness={0} />
        </mesh>
        {/* List bawah dinding (plint batu) */}
        <mesh position={[0, 0.22, 0.2]} receiveShadow>
          <boxGeometry args={[12.5, 0.44, 0.12]} />
          <meshStandardMaterial color="#CFC5B4" roughness={0.9} metalness={0} />
        </mesh>
        {/* List atas dinding */}
        <mesh position={[0, 4.18, 0.12]}>
          <boxGeometry args={[12.5, 0.18, 0.48]} />
          <meshStandardMaterial color="#D8CEBE" roughness={0.9} metalness={0} />
        </mesh>

        {/* Relung lengkung teal lembut di tengah */}
        <mesh position={[0, 1.65, 0.19]}>
          <boxGeometry args={[3.2, 2.5, 0.06]} />
          <meshStandardMaterial color="#DCECE8" roughness={0.92} metalness={0} />
        </mesh>
        <mesh position={[0, 2.9, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.06, 20, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#DCECE8" roughness={0.92} metalness={0} />
        </mesh>

        {/* Aksen kayu minimalis (bangku taman rendah) */}
        <group position={[2.6, 0, 0.72]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.1, 0.46]} />
            <meshStandardMaterial color="#B9936C" roughness={0.86} metalness={0} />
          </mesh>
          <mesh position={[-0.58, 0.18, 0]} castShadow>
            <boxGeometry args={[0.1, 0.36, 0.38]} />
            <meshStandardMaterial color="#9C7853" roughness={0.88} metalness={0} />
          </mesh>
          <mesh position={[0.58, 0.18, 0]} castShadow>
            <boxGeometry args={[0.1, 0.36, 0.38]} />
            <meshStandardMaterial color="#9C7853" roughness={0.88} metalness={0} />
          </mesh>
        </group>

        {/* Tanaman low-poly pot kiri */}
        <group position={[-2.9, 0, 0.75]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.2, 0.56, 8]} />
            <meshStandardMaterial color="#C88D6B" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <icosahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#6D9B84" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0.22, 1.05, 0.08]} castShadow>
            <icosahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#84B299" roughness={0.88} flatShading />
          </mesh>
        </group>

        {/* Tanaman low-poly pot kanan */}
        <group position={[3.9, 0, 0.65]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.48, 8]} />
            <meshStandardMaterial color="#BFA282" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <coneGeometry args={[0.38, 0.85, 7]} />
            <meshStandardMaterial color="#5E8E79" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 1.08, 0]} castShadow>
            <coneGeometry args={[0.26, 0.62, 7]} />
            <meshStandardMaterial color="#78AA92" roughness={0.88} flatShading />
          </mesh>
        </group>
      </group>

      {/* === KERAN AIR WUDU & BASKOM 3D SEDERHANA (sisi kiri depan) === */}
      <group position={[-2.15, 0, 0.4]}>
        {/* Pilar / dudukan keran */}
        <mesh position={[-0.25, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.12, 0.22]} />
          <meshStandardMaterial color="#C8BFB0" roughness={0.86} metalness={0} />
        </mesh>
        {/* Pipa horizontal keran */}
        <mesh position={[0.02, 0.96, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Moncong keran menghadap bawah */}
        <mesh position={[0.21, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.12, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Tuas / handle biru air */}
        <mesh position={[0.02, 1.04, 0]} castShadow>
          <boxGeometry args={[0.16, 0.04, 0.06]} />
          <meshStandardMaterial color="#0284C7" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Baskom batu tempat menampung air */}
        <mesh position={[0.21, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.26, 0.36, 12]} />
          <meshStandardMaterial color="#D6CFC4" roughness={0.88} flatShading />
        </mesh>
        {/* Permukaan air dalam baskom */}
        <mesh position={[0.21, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 16]} />
          <meshStandardMaterial
            color="#7DD3FC"
            roughness={0.2}
            metalness={0.05}
            transparent
            opacity={0.82}
          />
        </mesh>
        {/* Riak cincin air mengembang */}
        <mesh
          position={[0.21, 0.372, 0]}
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

        {/* Aliran & partikel tetesan air jatuh */}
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

      {/* Garis langkah/permadani batu halus di bawah karakter */}
      <mesh position={[0.2, 0.018, 0.3]} receiveShadow>
        <boxGeometry args={[3.4, 0.018, 1.8]} />
        <meshStandardMaterial color="#DFD6C7" roughness={0.92} metalness={0} />
      </mesh>

      {/* Sedikit variasi ambient warna tanah jauh di luar batas panggung */}
      <mesh position={[0, -0.08, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[28, 24]} />
        <meshStandardMaterial
          color={frame > WUDU_TOTAL_FRAMES * 0.72 ? "#E8DFCE" : "#DDE4E0"}
          roughness={1}
          metalness={0}
        />
      </mesh>
    </group>
  );
};

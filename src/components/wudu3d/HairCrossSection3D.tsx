import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface HairCrossSection3DProps {
  visible: boolean;
  /** "outer-only" (Adegan 4: air hanya di luar, kulit kering) atau "cross-section" (Adegan 5: rambut disibak & air menembus kulit) */
  mode: "outer-only" | "cross-section";
  /** Frame relatif sejak mode aktif dimulai */
  localFrame: number;
  position?: [number, number, number];
}

/**
 * Peraga 3D makro & penampang melintang (cross-section) kulit + rambut 'idzar:
 * - Mode `outer-only` (Adegan 4): helai rambut lebat, tetesan air hanya mengalir
 *   di permukaan luar; kulit di bawahnya tetap kering.
 * - Mode `cross-section` (Adegan 5): rambut disibak halus ke kiri/kanan,
 *   aliran air biru menembus celah-celah rambut hingga merata membasahi kulit.
 */
export const HairCrossSection3D: React.FC<HairCrossSection3DProps> = ({
  visible,
  mode,
  localFrame,
  position = [0, 1.85, 0],
}) => {
  const frame = useCurrentFrame();
  if (!visible) return null;

  const isPenetrating = mode === "cross-section";

  // Progres penyibakan rambut & pembasahan kulit pada Adegan 5
  const partProgress = isPenetrating
    ? interpolate(localFrame, [32, 85], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const wetProgress = isPenetrating
    ? interpolate(localFrame, [52, 125], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Barisan helai rambut 'idzar lebat
  const cols = [-0.68, -0.45, -0.22, 0, 0.22, 0.45, 0.68];
  const rows = [-0.14, 0, 0.14];

  return (
    <group position={position} rotation={[0.14, -0.1, 0]}>
      {/* Lapisan bawah (jaringan dalam penampang kulit) */}
      <mesh position={[0, -0.62, 0]} receiveShadow>
        <boxGeometry args={[2.15, 0.34, 0.92]} />
        <meshStandardMaterial color="#DFB8A0" roughness={0.92} />
      </mesh>
      {/* Lapisan tengah kulit */}
      <mesh position={[0, -0.34, 0]} receiveShadow>
        <boxGeometry args={[2.15, 0.24, 0.92]} />
        <meshStandardMaterial color="#EBCBB2" roughness={0.9} />
      </mesh>
      {/* Permukaan atas kulit (kering = krem hangat, basah = biru langit lembut berkilau) */}
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <boxGeometry args={[2.15, 0.14, 0.92]} />
        <meshStandardMaterial
          color={wetProgress > 0.25 ? "#BAE6FD" : "#F4DFCC"}
          emissive="#0284C7"
          emissiveIntensity={wetProgress * 0.22}
          roughness={0.85 - wetProgress * 0.55}
        />
      </mesh>

      {/* Lapisan genangan air tipis merata di permukaan kulit (muncul saat Adegan 5) */}
      {wetProgress > 0.05 && (
        <mesh position={[0, -0.075, 0]} scale={[wetProgress, 1, 1]}>
          <boxGeometry args={[2.06, 0.04, 0.86]} />
          <meshStandardMaterial
            color="#38BDF8"
            transparent
            opacity={0.78 * wetProgress}
            roughness={0.14}
          />
        </mesh>
      )}

      {/* Helai rambut 'idzar lebat (disibak halus saat Adegan 5) */}
      {cols.map((cx, cIdx) =>
        rows.map((rz, rIdx) => {
          const sideSign = cx < 0 ? -1 : cx > 0 ? 1 : cIdx % 2 === 0 ? -1 : 1;
          const tiltZ = sideSign * partProgress * (0.34 + Math.abs(cx) * 0.22);
          const height = 0.86 + ((cIdx + rIdx) % 2) * 0.12;
          return (
            <group
              key={`${cIdx}-${rIdx}`}
              position={[cx, -0.1, rz]}
              rotation={[0, 0, tiltZ]}
            >
              <mesh position={[0, height / 2, 0]} castShadow>
                <cylinderGeometry args={[0.022, 0.032, height, 8]} />
                <meshStandardMaterial
                  color={(cIdx + rIdx) % 2 === 0 ? "#4B3A2F" : "#6B5546"}
                  roughness={0.88}
                />
              </mesh>
            </group>
          );
        }),
      )}

      {/* === PARTIKEL AIR === */}
      {!isPenetrating ? (
        /* Adegan 4: Tetesan air hanya mengalir di permukaan LUAR/ATAS rambut */
        [-0.56, -0.24, 0.08, 0.4, 0.62].map((dx, idx) => {
          const t = (frame * 0.06 + idx * 0.2) % 1;
          const x = dx + t * 0.34;
          const y = 0.92 - Math.pow(t, 1.4) * 0.16;
          return (
            <mesh key={idx} position={[x, y, 0.12]}>
              <sphereGeometry args={[0.062, 10, 10]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.22}
                roughness={0.16}
              />
            </mesh>
          );
        })
      ) : (
        /* Adegan 5: Aliran air biru menembus celah-celah rambut hingga menyentuh kulit */
        [-0.54, -0.27, 0, 0.27, 0.54].map((dx, idx) => {
          const t = (frame * 0.055 + idx * 0.19) % 1;
          const targetY = 0.92 - t * 0.96;
          const wobbleX = Math.sin(t * Math.PI * 2 + idx) * 0.04;
          return (
            <mesh key={idx} position={[dx + wobbleX, targetY, 0.06]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.32}
                roughness={0.14}
              />
            </mesh>
          );
        })
      )}

      {/* Label kecil blok kulit kering/basah */}
      {!isPenetrating && (
        <mesh position={[0, -0.15, 0.47]}>
          <boxGeometry args={[1.2, 0.04, 0.02]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
};

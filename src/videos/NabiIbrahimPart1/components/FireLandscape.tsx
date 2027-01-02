import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { NIB1_COLORS } from "../theme";

interface FireLandscapeProps {
  mood: "bonfire" | "sanctuary" | "study" | "night" | "modern";
  flameIntensity?: number;
}

/**
 * Latar 3D/SVG deterministik penuh (1080×1920) untuk adegan cerita Nabi Ibrahim Part 1.
 * Tanpa Math.random(): seluruh kobaran api, bara, bintang, dan kabut dihitung dari frame.
 */
export const FireLandscape: React.FC<FireLandscapeProps> = ({
  mood,
  flameIntensity = 1,
}) => {
  const frame = useCurrentFrame();

  const bgGradient =
    mood === "bonfire"
      ? "linear-gradient(180deg, #160A07 0%, #3A130A 44%, #6D220D 76%, #241009 100%)"
      : mood === "sanctuary"
        ? "linear-gradient(180deg, #0E1B2A 0%, #1B3347 42%, #3D2818 75%, #1D1510 100%)"
        : mood === "study"
          ? "linear-gradient(180deg, #171A21 0%, #262A34 48%, #342A22 82%, #1D1814 100%)"
          : mood === "modern"
            ? "linear-gradient(180deg, #0C1524 0%, #162942 48%, #1E3B5A 80%, #101A28 100%)"
            : "linear-gradient(180deg, #09111B 0%, #122233 52%, #1C2D3D 82%, #0E1720 100%)";

  const embers = Array.from({ length: 22 }, (_, i) => {
    const seed = (i * 73 + 19) % 100;
    const x = 80 + ((i * 97 + 41) % 920);
    const speed = 2.4 + (i % 5) * 0.65;
    const y = 1650 - (((frame * speed + seed * 14) % 1200));
    const sway = Math.sin(frame * 0.06 + i * 1.1) * 18;
    const r = 3 + (i % 4) * 1.8;
    const op = Math.max(0, Math.min(0.85, (y - 450) / 700)) * flameIntensity;
    return { x: x + sway, y, r, op };
  });

  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = 50 + ((i * 137 + 23) % 980);
    const y = 120 + ((i * 89 + 17) % 620);
    const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.07 + i * 1.7));
    return { x, y, r: 1.5 + (i % 3) * 0.9, twinkle };
  });

  return (
    <AbsoluteFill style={{ background: bgGradient, overflow: "hidden" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <radialGradient id="fireGlow" cx="50%" cy="68%" r="55%">
            <stop offset="0%" stopColor="#FF9E3D" stopOpacity={0.58 * flameIntensity} />
            <stop offset="45%" stopColor="#D94E1F" stopOpacity={0.32 * flameIntensity} />
            <stop offset="100%" stopColor="#1A0905" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coolSanctuary" cx="50%" cy="62%" r="42%">
            <stop offset="0%" stopColor="#9CE4FF" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#4EA8DE" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0E1B2A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={mood === "modern" ? "#172A40" : mood === "study" ? "#2E251D" : "#2D1A12"}
            />
            <stop offset="100%" stopColor="#0D0806" />
          </linearGradient>
        </defs>

        {/* Bintang malam untuk mood night / sanctuary / modern */}
        {(mood === "night" || mood === "sanctuary" || mood === "modern") &&
          stars.map((s, idx) => (
            <circle
              key={`star-${idx}`}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#FFF8E7"
              opacity={s.twinkle}
            />
          ))}

        {/* Siluet bukit / arsitektur Babilonia jauh */}
        <path
          d="M0,1260 Q190,1180 390,1240 T820,1215 T1080,1250 L1080,1450 L0,1450 Z"
          fill={mood === "bonfire" ? "#240D08" : "#15202B"}
          opacity={0.85}
        />

        {/* Pijar api atau zona dingin */}
        {(mood === "bonfire" || mood === "sanctuary") && (
          <rect x="0" y="500" width="1080" height="1100" fill="url(#fireGlow)" />
        )}
        {mood === "sanctuary" && (
          <rect x="120" y="650" width="840" height="820" fill="url(#coolSanctuary)" />
        )}

        {/* Lidah api raksasa deterministik */}
        {(mood === "bonfire" || mood === "sanctuary") &&
          [0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const baseX = 110 + idx * 145;
            const wave = Math.sin(frame * 0.14 + idx * 1.3) * 26;
            const h = (260 + (idx % 3) * 70) * flameIntensity;
            const outerColor = mood === "sanctuary" && idx >= 2 && idx <= 4 ? "#56CCF2" : "#FF6B1A";
            const innerColor = mood === "sanctuary" && idx >= 2 && idx <= 4 ? "#E0F7FF" : "#FFD166";
            return (
              <g key={`flame-${idx}`} opacity={0.78 * flameIntensity}>
                <path
                  d={`M ${baseX - 68} 1355 Q ${baseX - 42} ${1355 - h * 0.55} ${baseX + wave} ${1355 - h} Q ${baseX + 52} ${1355 - h * 0.5} ${baseX + 68} 1355 Z`}
                  fill={outerColor}
                />
                <path
                  d={`M ${baseX - 34} 1355 Q ${baseX - 18} ${1355 - h * 0.42} ${baseX + wave * 0.7} ${1355 - h * 0.72} Q ${baseX + 26} ${1355 - h * 0.4} ${baseX + 34} 1355 Z`}
                  fill={innerColor}
                />
              </g>
            );
          })}

        {/* Lantai pijakan Y=1350 (selaras dengan kaki CharacterRig) */}
        <path
          d="M0,1345 Q540,1330 1080,1345 L1080,1920 L0,1920 Z"
          fill="url(#groundGrad)"
        />
        <line
          x1="0"
          y1="1345"
          x2="1080"
          y2="1345"
          stroke={mood === "sanctuary" ? "#7ED9FF" : NIB1_COLORS.ember}
          strokeOpacity={0.28}
          strokeWidth={2}
        />

        {/* Partikel bara api / cahaya naik */}
        {(mood === "bonfire" || mood === "sanctuary") &&
          embers.map((e, idx) => (
            <circle
              key={`ember-${idx}`}
              cx={e.x}
              cy={e.y}
              r={e.r}
              fill={mood === "sanctuary" && idx % 2 === 0 ? "#AEEBFF" : "#FFB347"}
              opacity={e.op}
            />
          ))}
      </svg>
    </AbsoluteFill>
  );
};

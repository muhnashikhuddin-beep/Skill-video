import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

export type HijrahMapStage = 1 | 2 | 3 | 4;

interface MapWaypoint {
  name: string;
  x: number;
  y: number;
  labelOffsetX: number;
  labelOffsetY: number;
  textAnchor: "start" | "middle" | "end";
  showFromProgress: number;
  isMajor?: boolean;
}

/**
 * Koordinat stilistik pada viewBox 1080×1920 untuk peta perjalanan hijrah
 * (Makkah -> selatan Gua Tsur -> memutar pesisir Laut Merah -> Quba -> Madinah).
 */
const HIJRAH_WAYPOINTS: MapWaypoint[] = [
  {
    name: "Makkah",
    x: 680,
    y: 1380,
    labelOffsetX: 26,
    labelOffsetY: 10,
    textAnchor: "start",
    showFromProgress: 0.0,
    isMajor: true,
  },
  {
    name: "Gua Tsur",
    x: 705,
    y: 1545,
    labelOffsetX: 24,
    labelOffsetY: 12,
    textAnchor: "start",
    showFromProgress: 0.14,
    isMajor: true,
  },
  {
    name: "Usfan",
    x: 420,
    y: 1340,
    labelOffsetX: -24,
    labelOffsetY: 8,
    textAnchor: "end",
    showFromProgress: 0.34,
  },
  {
    name: "Amaj",
    x: 345,
    y: 1210,
    labelOffsetX: -24,
    labelOffsetY: 6,
    textAnchor: "end",
    showFromProgress: 0.44,
  },
  {
    name: "Qudaid",
    x: 295,
    y: 1065,
    labelOffsetX: -24,
    labelOffsetY: 6,
    textAnchor: "end",
    showFromProgress: 0.54,
  },
  {
    name: "Al-'Araj",
    x: 340,
    y: 895,
    labelOffsetX: -24,
    labelOffsetY: 6,
    textAnchor: "end",
    showFromProgress: 0.66,
  },
  {
    name: "Bathn Ri'm",
    x: 455,
    y: 770,
    labelOffsetX: -22,
    labelOffsetY: -12,
    textAnchor: "end",
    showFromProgress: 0.74,
  },
  {
    name: "Quba",
    x: 615,
    y: 660,
    labelOffsetX: 24,
    labelOffsetY: 8,
    textAnchor: "start",
    showFromProgress: 0.85,
    isMajor: true,
  },
  {
    name: "Bani Salim",
    x: 632,
    y: 590,
    labelOffsetX: 24,
    labelOffsetY: 4,
    textAnchor: "start",
    showFromProgress: 0.92,
  },
  {
    name: "Madinah",
    x: 640,
    y: 515,
    labelOffsetX: 26,
    labelOffsetY: 6,
    textAnchor: "start",
    showFromProgress: 0.98,
    isMajor: true,
  },
];

// Jalur utama kafilah (utara lurus melalui sekitar Badar) — garis putus-putus samar
const CARAVAN_PATH =
  "M 680 1380 C 660 1180, 625 970, 560 800 C 520 695, 595 595, 640 515";

// Jalur hijrah aktual: Makkah -> selatan Gua Tsur -> memutar barat menyisir Laut Merah -> Quba -> Madinah
const HIJRAH_PATH =
  "M 680 1380 C 712 1455, 725 1515, 705 1545 C 625 1575, 495 1470, 420 1340 C 375 1265, 355 1245, 345 1210 C 315 1135, 285 1110, 295 1065 C 308 995, 308 955, 340 895 C 375 832, 412 805, 455 770 C 518 718, 575 692, 615 660 C 625 638, 630 612, 632 590 C 636 560, 638 538, 640 515";

const STAGE_RANGES: Record<HijrahMapStage, [number, number]> = {
  1: [0.0, 0.22], // Makkah -> Gua Tsur
  2: [0.22, 0.56], // Gua Tsur -> pesisir (Usfan, Amaj, Qudaid)
  3: [0.56, 0.85], // Qudaid -> Al-'Araj -> Bathn Ri'm -> mendekati Quba
  4: [0.85, 1.0], // Quba -> Bani Salim -> pusat Madinah
};

const TOTAL_PATH_LEN = 1920;

export const HijrahRouteMap: React.FC<{
  stage: HijrahMapStage;
  progress: number; // 0..1 dalam sequence peta saat ini
  fontFamily: string;
}> = ({ stage, progress, fontFamily }) => {
  const [fromP, toP] = STAGE_RANGES[stage];
  const routeProgress = interpolate(
    progress,
    [0, 1],
    [fromP, toP],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const dashOffset = TOTAL_PATH_LEN * (1 - routeProgress);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, #232A38 0%, #151B27 65%, #0D1119 100%)",
        overflow: "hidden",
      }}
    >
      {/* Tekstur perkamen gelap halus */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="redSeaGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#102133" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#1B3047" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#1B3047" stopOpacity="0" />
          </linearGradient>
          <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="compassGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C89D46" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#C89D46" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Grid kartografi halus */}
        {[200, 400, 600, 800, 1000, 1200, 1400, 1600].map((y) => (
          <line
            key={`hy-${y}`}
            x1="0"
            y1={y}
            x2="1080"
            y2={y}
            stroke="rgba(200, 157, 70, 0.06)"
            strokeWidth="1.2"
          />
        ))}
        {[180, 360, 540, 720, 900].map((x) => (
          <line
            key={`vx-${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="1920"
            stroke="rgba(200, 157, 70, 0.06)"
            strokeWidth="1.2"
          />
        ))}

        {/* Garis pantai Laut Merah di sisi barat */}
        <path
          d="M 0 380 L 145 450 C 175 620, 150 760, 210 930 C 265 1090, 240 1245, 315 1410 C 370 1530, 330 1660, 285 1920 L 0 1920 Z"
          fill="url(#redSeaGrad)"
        />
        <path
          d="M 145 450 C 175 620, 150 760, 210 930 C 265 1090, 240 1245, 315 1410 C 370 1530, 330 1660, 285 1920"
          fill="none"
          stroke="rgba(130, 178, 214, 0.25)"
          strokeWidth="3"
        />

        {/* Label Laut Merah */}
        <text
          x="105"
          y="1080"
          transform="rotate(-76, 105, 1080)"
          fill="rgba(165, 200, 224, 0.32)"
          fontFamily={fontFamily}
          fontSize="28"
          fontWeight="600"
          letterSpacing="12"
          textAnchor="middle"
        >
          LAUT MERAH
        </text>

        {/* Kontur pegunungan Hijaz halus */}
        <path
          d="M 520 620 Q 590 560 660 620 M 490 880 Q 560 820 630 880 M 610 1120 Q 690 1055 770 1120 M 665 1300 Q 745 1235 825 1300 M 540 1480 Q 620 1415 700 1480 M 730 1540 Q 810 1475 890 1540"
          fill="none"
          stroke="rgba(200, 157, 70, 0.14)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Jalur kafilah umum (lurus ke utara melewati sekitar Badar) — garis putus-putus samar */}
        <path
          d={CARAVAN_PATH}
          fill="none"
          stroke="rgba(220, 212, 195, 0.28)"
          strokeWidth="3.5"
          strokeDasharray="12 14"
        />
        <text
          x="615"
          y="965"
          fill="rgba(220, 212, 195, 0.36)"
          fontFamily={fontFamily}
          fontSize="22"
          fontWeight="500"
          letterSpacing="2"
        >
          Jalur kafilah (Badar)
        </text>

        {/* Bayangan jalur hijrah penuh */}
        <path
          d={HIJRAH_PATH}
          fill="none"
          stroke="rgba(200, 157, 70, 0.14)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Garis emas solid bergerak bertahap */}
        <path
          d={HIJRAH_PATH}
          fill="none"
          stroke="#E9C46A"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={TOTAL_PATH_LEN}
          strokeDashoffset={dashOffset}
          filter="url(#goldGlow)"
        />

        {/* Kompas kartografi minimalis di area terbuka kanan atas */}
        <g transform="translate(870, 320)" opacity="0.48">
          <circle cx="0" cy="0" r="64" fill="url(#compassGlow)" />
          <circle
            cx="0"
            cy="0"
            r="46"
            fill="none"
            stroke="#C89D46"
            strokeWidth="1.5"
          />
          <path d="M 0 -54 L 8 0 L 0 54 L -8 0 Z" fill="#C89D46" opacity="0.7" />
          <path d="M -54 0 L 0 -8 L 54 0 L 0 8 Z" fill="#C89D46" opacity="0.4" />
          <text
            x="0"
            y="-64"
            fill="#E9C46A"
            fontFamily={fontFamily}
            fontSize="18"
            fontWeight="700"
            textAnchor="middle"
          >
            U
          </text>
        </g>

        {/* Titik & label kota/singgahan */}
        {HIJRAH_WAYPOINTS.map((wp) => {
          const isReached = routeProgress >= wp.showFromProgress - 0.02;
          const opacity = interpolate(
            routeProgress,
            [wp.showFromProgress - 0.04, wp.showFromProgress + 0.04],
            [0.22, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const r = wp.isMajor ? 10 : 6.5;

          return (
            <g key={wp.name} opacity={opacity}>
              {isReached && wp.isMajor && (
                <circle
                  cx={wp.x}
                  cy={wp.y}
                  r={22}
                  fill="rgba(233, 196, 106, 0.2)"
                />
              )}
              <circle
                cx={wp.x}
                cy={wp.y}
                r={r}
                fill={isReached ? "#F2FF4A" : "#C89D46"}
                stroke="#151B27"
                strokeWidth="3"
              />
              <text
                x={wp.x + wp.labelOffsetX}
                y={wp.y + wp.labelOffsetY}
                fill={isReached ? "#FFFFFF" : "rgba(255,255,255,0.6)"}
                fontFamily={fontFamily}
                fontSize={wp.isMajor ? 32 : 24}
                fontWeight={wp.isMajor ? 700 : 500}
                textAnchor={wp.textAnchor}
              >
                {wp.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Vignette halus */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 48%, rgba(6,9,15,0.68) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

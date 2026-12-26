import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";

export type HijrahMapStage = 1 | 2 | 3 | 4;

/**
 * Dimensi piksel asli public/images/hijrah/peta-referensi.jpg (733 x 1024).
 * Seluruh koordinat jalur dikonversi langsung dari persentase kalibrasi
 * grid 5% di atas cetakan garis putus-putus hitam peta asli.
 */
const MAP_W = 733;
const MAP_H = 1024;

const pct = (px: number, py: number): [number, number] => [
  Math.round(((px * MAP_W) / 100) * 10) / 10,
  Math.round(((py * MAP_H) / 100) * 10) / 10,
];

const toPath = (points: Array<[number, number]>): string => {
  if (points.length === 0) return "";
  const [x0, y0] = pct(points[0][0], points[0][1]);
  if (points.length === 1) return `M ${x0} ${y0}`;
  let d = `M ${x0} ${y0}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = pct(points[i][0], points[i][1]);
    d += ` L ${x} ${y}`;
  }
  return d;
};

// 4 segmen <path pathLength="1"> TERPISAH mengikuti garis putus-putus hitam asli
const LEG1_PATH = toPath([
  [78.2, 90.0], // Mekah (pusat lingkaran merah)
  [75.8, 90.2],
  [73.0, 90.2], // Bukit Tsur / Gua Tsur (STOP MUTLAK di sini)
]);

const LEG2_PATH = toPath([
  [73.0, 90.2], // Bukit Tsur
  [69.0, 91.5],
  [63.0, 91.5],
  [58.0, 89.2],
  [56.6, 85.0],
  [57.2, 82.0],
  [61.5, 79.8],
  [66.2, 78.8],
  [66.8, 75.8],
  [65.2, 71.5],
  [60.2, 67.8], // Usfan (arah panah putus-putus)
  [55.0, 64.5],
  [55.0, 62.0],
  [58.8, 58.2],
  [61.2, 55.2], // dekat Kadid atas / Kemah Umm Ma'bad
  [58.5, 52.0],
  [53.2, 50.2],
  [48.2, 48.8], // Al-Juhfah (STOP)
]);

const LEG3_PATH = toPath([
  [48.2, 48.8], // Al-Juhfah
  [43.6, 44.0],
  [43.8, 40.2],
  [46.2, 34.8], // Thanniyat Al-Murrah
  [47.5, 32.0], // Mulijah Laqaf
  [49.2, 29.0],
  [49.3, 25.8], // Bathnu Dzu Kasyra
  [47.0, 22.8], // Dzu-Salmi
  [43.2, 21.0],
  [40.4, 19.6], // al-Araj
  [43.8, 16.5],
  [45.5, 14.8], // Ar-Ruaitsah
  [49.0, 13.8], // Mallal
  [53.2, 12.2], // Batn Rim
  [58.8, 10.2], // Quba (STOP)
]);

const LEG4_PATH = toPath([
  [58.8, 10.2], // Quba
  [62.2, 9.2],
  [65.4, 8.6], // Madinah (pusat lingkaran biru besar)
]);

const [MEKAH_X, MEKAH_Y] = pct(78.2, 90.0);
const [TSUR_X, TSUR_Y] = pct(73.0, 90.2);
const [QUBA_X, QUBA_Y] = pct(58.8, 10.2);
const [MADINAH_X, MADINAH_Y] = pct(65.4, 8.6);

/**
 * Render satu leg garis biru bercahaya dengan inti tipis terang #E0F2FE.
 */
const GlowingBlueLeg: React.FC<{
  d: string;
  progress: number; // 0..1
  visible: boolean;
}> = ({ d, progress, visible }) => {
  if (!visible || progress <= 0.001) return null;
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <g>
      {/* Glow biru lembut */}
      <path
        d={d}
        fill="none"
        stroke="#1D8CF8"
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - clamped}
        opacity={0.48}
        filter="url(#hijrahBlueGlow)"
      />
      {/* Garis utama biru perjalanan */}
      <path
        d={d}
        fill="none"
        stroke="#38BDF8"
        strokeWidth={6.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - clamped}
      />
      {/* Inti tipis terang */}
      <path
        d={d}
        fill="none"
        stroke="#E0F2FE"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - clamped}
        opacity={0.95}
      />
    </g>
  );
};

const PulsePin: React.FC<{
  cx: number;
  cy: number;
  label: string;
  labelAlign?: "left" | "right" | "above" | "below" | "below-right";
  dotColor?: string;
  ringColor?: string;
  pulsePhase: number; // 0..1 berulang
  fontFamily: string;
}> = ({
  cx,
  cy,
  label,
  labelAlign = "left",
  dotColor = "#E0F2FE",
  ringColor = "#1D8CF8",
  pulsePhase,
  fontFamily,
}) => {
  const ringR = 12 + pulsePhase * 24;
  const ringOpacity = (1 - pulsePhase) * 0.78;

  let lx = cx - 18;
  let ly = cy + 6;
  let anchor: "start" | "middle" | "end" = "end";
  if (labelAlign === "right") {
    lx = cx + 18;
    anchor = "start";
  } else if (labelAlign === "above") {
    lx = cx;
    ly = cy - 22;
    anchor = "middle";
  } else if (labelAlign === "below") {
    lx = cx;
    ly = cy + 34;
    anchor = "middle";
  } else if (labelAlign === "below-right") {
    lx = cx + 12;
    ly = cy + 34;
    anchor = "middle";
  }

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={ringR}
        fill="rgba(56, 189, 248, 0.25)"
        stroke={ringColor}
        strokeWidth={2.4}
        opacity={ringOpacity}
      />
      <circle
        cx={cx}
        cy={cy}
        r={9.5}
        fill={dotColor}
        stroke={ringColor}
        strokeWidth={4}
        filter="url(#hijrahBlueGlow)"
      />
      {/* Label ringkas dengan outline gelap/terang halus agar terbaca jelas di atas peta */}
      <text
        x={lx}
        y={ly}
        fontFamily={fontFamily}
        fontSize={19}
        fontWeight={800}
        textAnchor={anchor}
        fill="#0F172A"
        stroke="rgba(255,255,255,0.95)"
        strokeWidth={5.5}
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
};

export const HijrahRouteMap: React.FC<{
  stage: HijrahMapStage;
  progress: number; // 0..1 di dalam durasi segmen peta aktif
  legProgressOverride?: number; // khusus tahap 1 agar leg1 berhenti tepat di kata "Gua Tsur"
  timeSec: number;
  fontFamily: string;
}> = ({ stage, progress, legProgressOverride, timeSec, fontFamily }) => {
  const pulsePhase = (timeSec * 0.9) % 1;

  // Hitung progress masing-masing dari 4 leg terpisah
  let leg1 = 0;
  let leg2 = 0;
  let leg3 = 0;
  let leg4 = 0;

  let showLeg1 = false;
  let showLeg2 = false;
  let showLeg3 = false;
  let showLeg4 = false;

  if (stage === 1) {
    showLeg1 = true;
    leg1 =
      legProgressOverride !== undefined
        ? Math.max(0, Math.min(1, legProgressOverride))
        : interpolate(progress, [0, 0.55], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
  } else if (stage === 2) {
    showLeg1 = true;
    showLeg2 = true;
    leg1 = 1;
    leg2 = interpolate(progress, [0, 0.92], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (stage === 3) {
    showLeg1 = true;
    showLeg2 = true;
    showLeg3 = true;
    leg1 = 1;
    leg2 = 1;
    leg3 = interpolate(progress, [0, 0.9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  } else {
    showLeg1 = true;
    showLeg2 = true;
    showLeg3 = true;
    showLeg4 = true;
    leg1 = 1;
    leg2 = 1;
    leg3 = 1;
    leg4 = interpolate(progress, [0, 0.45], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  }

  // Kamera pan & zoom halus di atas peta asli (viewBox tetap 733x1024 agar jalur tidak pernah meleset)
  let scale = 1;
  let tx = 0; // dalam px layar 1080x1920
  let ty = 0;

  if (stage === 1) {
    // Zoom lembut ke selatan: Mekah - Bukit Tsur - Al-Hudaybiah
    scale = interpolate(progress, [0, 1], [1.45, 1.58], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    tx = -190;
    ty = -560;
  } else if (stage === 2) {
    // Pan menyisir pesisir selatan-tengah (Bukit Tsur -> Al-Juhfah)
    scale = 1.32;
    tx = interpolate(progress, [0, 1], [-80, 10]);
    ty = interpolate(progress, [0, 1], [-360, -20]);
  } else if (stage === 3) {
    // Pan naik ke utara (Al-Juhfah -> al-Araj -> Quba)
    scale = 1.34;
    tx = interpolate(progress, [0, 1], [10, -60]);
    ty = interpolate(progress, [0, 1], [20, 380]);
  } else {
    // Tahap 4: mulai dekat Quba-Madinah, lalu zoom out memperlihatkan seluruh rute biru Mekah-Madinah
    const zoomOut = interpolate(progress, [0.45, 0.92], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    scale = interpolate(zoomOut, [0, 1], [1.55, 1.0]);
    tx = interpolate(zoomOut, [0, 1], [-120, 0]);
    ty = interpolate(zoomOut, [0, 1], [540, 0]);
  }

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #2D261D 0%, #3E3325 22%, #3E3325 78%, #262018 100%)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: 1080,
          height: (1080 * MAP_H) / MAP_W,
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: "center center",
          position: "relative",
          boxShadow: "0 24px 80px rgba(0,0,0,0.65)",
        }}
      >
        {/* Peta asli UTUH tanpa diedit */}
        <Img
          src={staticFile("images/hijrah/peta-referensi.jpg")}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            objectFit: "fill",
          }}
        />

        {/* Overlay SVG tepat mengikuti dimensi asli 733x1024 */}
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          width="100%"
          height="100%"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          <defs>
            <filter
              id="hijrahBlueGlow"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="5.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 4 leg terpisah — TIDAK PERNAH 1 path utuh */}
          <GlowingBlueLeg d={LEG1_PATH} progress={leg1} visible={showLeg1} />
          <GlowingBlueLeg d={LEG2_PATH} progress={leg2} visible={showLeg2} />
          <GlowingBlueLeg d={LEG3_PATH} progress={leg3} visible={showLeg3} />
          <GlowingBlueLeg d={LEG4_PATH} progress={leg4} visible={showLeg4} />

          {/* Titik Awal Jelas: Mekah (selalu tampil pada semua tahap peta) */}
          <PulsePin
            cx={MEKAH_X}
            cy={MEKAH_Y}
            label="Awal • Mekah"
            labelAlign="below-right"
            dotColor="#F2FF4A"
            ringColor="#EF4444"
            pulsePhase={pulsePhase}
            fontFamily={fontFamily}
          />

          {/* Pin bersih resmi HANYA untuk Gua Tsur, Masjid Quba, dan Madinah
              (TANPA pin Suraqah dan TANPA pin Abu Buraidah!) */}
          {showLeg1 && leg1 >= 0.99 && (
            <PulsePin
              cx={TSUR_X}
              cy={TSUR_Y}
              label="Gua Tsur • 3 malam"
              labelAlign="left"
              pulsePhase={pulsePhase}
              fontFamily={fontFamily}
            />
          )}

          {showLeg3 && leg3 >= 0.99 && (
            <PulsePin
              cx={QUBA_X}
              cy={QUBA_Y}
              label="Masjid Quba • 4 hari"
              labelAlign="left"
              pulsePhase={pulsePhase}
              fontFamily={fontFamily}
            />
          )}

          {showLeg4 && leg4 >= 0.99 && (
            <PulsePin
              cx={MADINAH_X}
              cy={MADINAH_Y}
              label="Madinah • Rumah Abu Ayyub"
              labelAlign="above"
              pulsePhase={pulsePhase}
              fontFamily={fontFamily}
            />
          )}
        </svg>
      </div>

      {/* Vignette tepi hangat gelap agar margin atas/bawah menyatu halus */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 56%, rgba(16,12,8,0.62) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const DUST_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const seed = i * 83.17 + 11.3;
  return {
    id: i,
    x: (seed * 19.7) % 100,
    y: (seed * 29.3) % 100,
    size: 2.2 + ((seed * 2.7) % 4.4),
    speedX: 0.45 + ((seed * 1.3) % 0.9),
    speedY: -0.22 - ((seed * 1.8) % 0.65),
    baseOpacity: 0.14 + ((seed * 3.9) % 0.24),
    phase: (seed * 0.8) % (Math.PI * 2),
  };
});

/**
 * Partikel debu keemasan halus yang melayang lambat di atas ilustrasi cat air.
 */
export const BilalDustOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {DUST_PARTICLES.map((p) => {
        const px = (p.x + t * p.speedX * 1.35) % 106;
        const py = (p.y + t * p.speedY * 1.6 + 120) % 106;
        const twinkle = 0.6 + 0.4 * Math.sin(t * 1.3 + p.phase);
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${px - 3}%`,
              top: `${py - 3}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: "#F6DF9F",
              opacity: p.baseOpacity * twinkle,
              boxShadow: `0 0 ${p.size * 2.8}px rgba(214, 168, 76, 0.45)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Overlay ilustratif tali tambang kasar bergaya tinta & cat air
 * membentang di atas jalanan berbatu pada adegan penyiksaan tali (Scene 4).
 */
export const RopeForegroundOverlay: React.FC<{ progress: number }> = ({
  progress,
}) => {
  const driftX = interpolate(progress, [0, 1], [-14, 14]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Gradasi tanah hangat bawah untuk fokus tali */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "44%",
          background:
            "linear-gradient(180deg, rgba(66,44,24,0) 0%, rgba(56,36,18,0.34) 48%, rgba(34,20,10,0.68) 100%)",
        }}
      />
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${driftX}px)`,
        }}
      >
        <defs>
          <linearGradient id="rope-base" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D4B2B" />
            <stop offset="35%" stopColor="#A87E4E" />
            <stop offset="70%" stopColor="#8A6138" />
            <stop offset="100%" stopColor="#583B20" />
          </linearGradient>
          <filter id="rope-shadow" x="-10%" y="-20%" width="120%" height="150%">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="8"
              floodColor="#24150A"
              floodOpacity="0.62"
            />
          </filter>
        </defs>

        {/* Bayangan siluet kaki-kaki jauh di lorong berdebu (tanpa wajah) */}
        <g opacity="0.28" fill="#3B2514">
          <path d="M265 1198 Q272 1140 282 1140 Q292 1140 296 1198 Z" />
          <path d="M312 1210 Q320 1160 328 1160 Q335 1160 340 1210 Z" />
          <path d="M742 1185 Q750 1134 758 1134 Q766 1134 772 1185 Z" />
        </g>

        {/* Tali tambang kasar terbentang diagonal di foreground */}
        <g filter="url(#rope-shadow)">
          <path
            d="M -40 1485 C 190 1410, 340 1540, 560 1490 C 760 1445, 890 1355, 1130 1415"
            fill="none"
            stroke="#362211"
            strokeWidth="36"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M -40 1485 C 190 1410, 340 1540, 560 1490 C 760 1445, 890 1355, 1130 1415"
            fill="none"
            stroke="url(#rope-base)"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Ulir serat tali pena tinta */}
          <path
            d="M -40 1485 C 190 1410, 340 1540, 560 1490 C 760 1445, 890 1355, 1130 1415"
            fill="none"
            stroke="#3A2512"
            strokeWidth="24"
            strokeDasharray="10 18"
            strokeLinecap="butt"
            opacity="0.52"
          />
          {/* Highlight serat atas terkena cahaya matahari */}
          <path
            d="M -40 1478 C 190 1403, 340 1533, 560 1483 C 760 1438, 890 1348, 1130 1408"
            fill="none"
            stroke="#D9BC8A"
            strokeWidth="4"
            strokeDasharray="24 22"
            opacity="0.6"
          />
          {/* Tali melingkar longgar di sisi kanan bawah */}
          <path
            d="M 670 1468 C 720 1555, 855 1570, 895 1500 C 930 1438, 820 1378, 765 1425 C 725 1458, 752 1525, 825 1515"
            fill="none"
            stroke="#362211"
            strokeWidth="26"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M 670 1468 C 720 1555, 855 1570, 895 1500 C 930 1438, 820 1378, 765 1425 C 725 1458, 752 1525, 825 1515"
            fill="none"
            stroke="url(#rope-base)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 670 1468 C 720 1555, 855 1570, 895 1500 C 930 1438, 820 1378, 765 1425 C 725 1458, 752 1525, 825 1515"
            fill="none"
            stroke="#3A2512"
            strokeWidth="17"
            strokeDasharray="8 14"
            opacity="0.48"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Siluet jubah kedua dari arah belakang (tanpa wajah) menemani figur di Scene 5
 * untuk menggambarkan Abu Bakar & Bilal melangkah bebas di senja Makkah yang teduh.
 */
export const SecondLiberationSilhouette: React.FC<{ progress: number }> = ({
  progress,
}) => {
  const driftY = interpolate(progress, [0, 1], [6, -10]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Hangat cahaya sore yang lega */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 54% 36%, rgba(255, 224, 152, 0.24) 0%, rgba(214, 154, 72, 0.08) 45%, rgba(44, 30, 18, 0.22) 100%)",
        }}
      />
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${driftY}px)`,
        }}
      >
        <defs>
          <linearGradient id="robe-back" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6E5A44" />
            <stop offset="55%" stopColor="#4F3D2C" />
            <stop offset="100%" stopColor="#35281C" />
          </linearGradient>
        </defs>
        {/* Bayangan tanah lembut */}
        <ellipse cx="428" cy="1595" rx="68" ry="18" fill="#2A1D12" opacity="0.34" />
        {/* Siluet jubah tampak belakang, tanpa wajah */}
        <g opacity="0.88">
          <path
            d="M 412 1218 C 402 1218, 392 1228, 392 1244 C 392 1258, 400 1268, 412 1272 L 444 1272 C 456 1268, 464 1258, 464 1244 C 464 1228, 454 1218, 444 1218 Z"
            fill="#E7D7BC"
            stroke="#2B1F15"
            strokeWidth="3.5"
          />
          {/* Lipatan sorban */}
          <path
            d="M 393 1242 Q 428 1228 463 1242"
            fill="none"
            stroke="#8C7458"
            strokeWidth="3"
          />
          {/* Ujung kain sorban menjuntai di belakang */}
          <path
            d="M 416 1268 Q 410 1320 422 1368 Q 434 1325 438 1268 Z"
            fill="#E1CEB0"
            stroke="#2B1F15"
            strokeWidth="3"
          />
          {/* Jubah lebar dari belakang */}
          <path
            d="M 394 1276 C 362 1296, 352 1360, 344 1562 C 378 1582, 474 1582, 502 1558 C 498 1364, 488 1296, 460 1276 Z"
            fill="url(#robe-back)"
            stroke="#261A10"
            strokeWidth="4"
          />
          {/* Garis lipatan kain pena tinta */}
          <path
            d="M 392 1330 Q 382 1450 374 1564 M 456 1320 Q 466 1445 470 1558 M 426 1365 Q 422 1465 426 1568"
            fill="none"
            stroke="#2C1F14"
            strokeWidth="2.8"
            opacity="0.55"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Siluet sudut atap Ka'bah bergaya cat air & tinta pena klasik
 * menghadap langit Makkah yang luas dan bercahaya keemasan (Penutup Chapter 2).
 */
export const KabahClosingSilhouette: React.FC<{ progress: number }> = ({
  progress,
}) => {
  const riseY = interpolate(progress, [0, 1], [18, 0]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Cahaya fajar keemasan lembut dari langit atas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 28%, rgba(255, 232, 168, 0.34) 0%, rgba(208, 152, 68, 0.16) 44%, rgba(28, 20, 12, 0.62) 100%)",
        }}
      />
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${riseY}px)`,
        }}
      >
        <defs>
          <linearGradient id="kabah-front" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26201B" />
            <stop offset="100%" stopColor="#14100D" />
          </linearGradient>
          <linearGradient id="kabah-side" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1A1511" />
            <stop offset="100%" stopColor="#0C0907" />
          </linearGradient>
          <linearGradient id="kiswah-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B88B3A" />
            <stop offset="50%" stopColor="#F0CE7A" />
            <stop offset="100%" stopColor="#A97B2E" />
          </linearGradient>
        </defs>

        {/* Cahaya halo keemasan tipis di belakang sudut Ka'bah */}
        <ellipse
          cx="540"
          cy="1260"
          rx="420"
          ry="210"
          fill="#F6D585"
          opacity="0.16"
        />

        {/* Sisi kiri Ka'bah */}
        <polygon
          points="155,1340 540,1215 540,1920 155,1920"
          fill="url(#kabah-side)"
          stroke="#0D0906"
          strokeWidth="3"
        />
        {/* Sisi kanan Ka'bah */}
        <polygon
          points="540,1215 925,1340 925,1920 540,1920"
          fill="url(#kabah-front)"
          stroke="#0D0906"
          strokeWidth="3"
        />
        {/* Pita emas kiswah (Hizam) sisi kiri */}
        <polygon
          points="155,1475 540,1362 540,1414 155,1525"
          fill="url(#kiswah-gold)"
          opacity="0.86"
        />
        {/* Pita emas kiswah (Hizam) sisi kanan */}
        <polygon
          points="540,1362 925,1475 925,1525 540,1414"
          fill="url(#kiswah-gold)"
          opacity="0.94"
        />
        {/* Garis tipis ornamen atas pita */}
        <polyline
          points="155,1486 540,1374 925,1486"
          fill="none"
          stroke="#261A0E"
          strokeWidth="3"
          opacity="0.55"
        />
        {/* Kilau cahaya hangat di tepi atap sudut Ka'bah */}
        <polyline
          points="155,1340 540,1215 925,1340"
          fill="none"
          stroke="#F7DEA0"
          strokeWidth="4"
          opacity="0.72"
        />
      </svg>
    </AbsoluteFill>
  );
};

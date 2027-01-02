import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  NIB1_COLORS,
  NIB1_FONTS,
  NIB1_KITAB_ASSETS,
  NIB1_MOTION,
  NIB1_SCENES,
} from "../theme";

/**
 * Scene 04 — Syaikh Husain al-Jisr & Kitab Al-Hushun Al-Hamidiyah (36.80 -> 50.940s, 432f).
 * Still-life editorial atmosferik tanpa karakter orang-orangan dan tanpa spotlight kerucut:
 * meja/rehal kayu minimalis, sampul Al-Hushun Al-Hamidiyah (1888 M), lentera kuning hangat,
 * gradasi radial halus, serta partikel debu cahaya melayang pelan.
 */
const DUST_MOTES = Array.from({ length: 28 }, (_, i) => ({
  x: random(`s04-dx-${i}`) * 100,
  y0: random(`s04-dy-${i}`) * 100,
  speed: 0.25 + random(`s04-ds-${i}`) * 0.45,
  r: 1.5 + random(`s04-dr-${i}`) * 3.0,
  swayAmp: 8 + random(`s04-da-${i}`) * 20,
  swayFreq: 0.02 + random(`s04-df-${i}`) * 0.03,
  phase: random(`s04-dp-${i}`) * Math.PI * 2,
}));

export const Scene04Ulama: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.ulama.startSec + frame / fps;

  const flicker =
    0.88 + Math.sin(frame * 0.14) * 0.06 + Math.sin(frame * 0.31) * 0.04;

  const titleSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const bookSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  // Penekanan lembut ketika narator menyebut "Al-Hushun Al-Hamidiyah" di ~49.23s
  const bookHighlight = interpolate(absSec, [47.53, 49.23, 50.94], [0, 1, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const driftY = Math.sin(frame * 0.035) * 4;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background:
          "linear-gradient(180deg, #110C09 0%, #1C130D 46%, #241710 74%, #100A07 100%)",
      }}
    >
      {/* Pendar cahaya lentera hangat (radial lembut tanpa banding) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 78% 58% at 64% 46%, rgba(255, 193, 102, ${0.26 * flicker}) 0%, rgba(196, 112, 48, ${0.12 * flicker}) 40%, rgba(17, 12, 9, 0) 76%)`,
        }}
      />

      {/* Pendar aksen lembut di belakang kitab */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 56% 42% at 44% 58%, rgba(212, 180, 117, ${0.14 + 0.14 * bookHighlight}) 0%, rgba(17, 12, 9, 0) 72%)`,
        }}
      />

      {/* Ilustrasi Still-Life: Meja, Rehal, Lentera, dan Partikel Debu Cahaya */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="s04-desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2518" />
            <stop offset="18%" stopColor="#2A1910" />
            <stop offset="100%" stopColor="#120B07" />
          </linearGradient>
          <linearGradient id="s04-brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C5A2C" />
            <stop offset="50%" stopColor="#E6C37A" />
            <stop offset="100%" stopColor="#6D4D23" />
          </linearGradient>
          <radialGradient id="s04-flame-core" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#FFF9E0" stopOpacity="1" />
            <stop offset="45%" stopColor="#FFC85E" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF8826" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="s04-wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6B442A" />
            <stop offset="100%" stopColor="#3E2516" />
          </linearGradient>
        </defs>

        {/* Rak lengkung arsitektur klasik sangat halus di latar */}
        <path
          d="M150,1220 L150,620 Q540,360 930,620 L930,1220"
          fill="none"
          stroke="rgba(212, 180, 117, 0.1)"
          strokeWidth={2}
        />
        <path
          d="M180,1220 L180,645 Q540,400 900,645 L900,1220"
          fill="none"
          stroke="rgba(212, 180, 117, 0.06)"
          strokeWidth={1.5}
        />

        {/* Permukaan meja kayu */}
        <rect x="0" y="1210" width="1080" height="710" fill="url(#s04-desk)" />
        <line
          x1="0"
          y1="1212"
          x2="1080"
          y2="1212"
          stroke="rgba(244, 196, 119, 0.3)"
          strokeWidth={2}
        />

        {/* Bayangan kontak lembut rehal & lentera */}
        <ellipse cx="470" cy="1238" rx="235" ry="22" fill="#090503" opacity="0.6" />
        <ellipse cx="835" cy="1236" rx="95" ry="18" fill="#090503" opacity="0.6" />

        {/* Rehal kayu bersilang */}
        <path
          d="M275,1235 L465,1120 L665,1235 L635,1242 L465,1148 L305,1242 Z"
          fill="url(#s04-wood)"
          stroke="#8C6240"
          strokeWidth={1.5}
        />
        <rect
          x="295"
          y="1125"
          width="350"
          height="16"
          rx="8"
          fill="#5A3923"
          stroke="#8C6240"
          strokeWidth={1.5}
        />

        {/* Lentera klasik kuningan */}
        <g transform="translate(835, 1085)">
          {/* Pendar kaca lentera */}
          <circle
            cx="0"
            cy="-25"
            r={82 * flicker}
            fill="url(#s04-flame-core)"
            opacity={0.45 * flicker}
          />
          {/* Alas */}
          <path d="M-48,145 L48,145 L36,120 L-36,120 Z" fill="url(#s04-brass)" />
          <rect x="-42" y="110" width="84" height="12" rx="4" fill="#9A723A" />
          {/* Kaca lentera */}
          <rect
            x="-32"
            y="-62"
            width="64"
            height="172"
            rx="16"
            fill="rgba(255, 224, 150, 0.16)"
            stroke="#D4B475"
            strokeWidth={2}
          />
          {/* Kerangka besi lentera */}
          <line x1="-12" y1="-62" x2="-12" y2="110" stroke="url(#s04-brass)" strokeWidth={3} />
          <line x1="12" y1="-62" x2="12" y2="110" stroke="url(#s04-brass)" strokeWidth={3} />
          {/* Nyala lentera */}
          <path
            d={`M-11,48 Q-6,${-4 + Math.sin(frame * 0.2) * 5} 0,${-28 + Math.cos(frame * 0.26) * 4} Q8,-2 11,48 Z`}
            fill="#FFAA3B"
            opacity={flicker}
          />
          <path
            d={`M-5,44 Q0,10 0,${-8 + Math.sin(frame * 0.3) * 3} Q4,12 5,44 Z`}
            fill="#FFF7D1"
            opacity={0.95}
          />
          {/* Kubah & cincin atas */}
          <path d="M-44,-60 Q0,-122 44,-60 Z" fill="url(#s04-brass)" />
          <circle cx="0" cy="-108" r="10" fill="none" stroke="#E6C37A" strokeWidth={4} />
        </g>

        {/* Partikel debu cahaya melayang pelan */}
        {DUST_MOTES.map((m, i) => {
          const progress = ((frame * m.speed * 0.18 + m.y0) % 100) / 100;
          const y = 1280 - progress * 920;
          const x =
            (m.x / 100) * 1080 + Math.sin(frame * m.swayFreq + m.phase) * m.swayAmp;
          const alpha =
            Math.sin(progress * Math.PI) *
            (0.28 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.05 + m.phase)));
          return <circle key={i} cx={x} cy={y} r={m.r} fill="#FFE3A3" opacity={alpha} />;
        })}
      </svg>

      {/* Sampul Kitab Al-Hushun Al-Hamidiyah berdiri anggun di atas rehal */}
      <div
        style={{
          position: "absolute",
          left: 280,
          top: 565 + driftY,
          width: 380,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: bookSpring,
          transform: `translateY(${(1 - bookSpring) * 28}px) scale(${0.94 + 0.06 * bookSpring})`,
        }}
      >
        <div
          style={{
            width: 356,
            height: 516,
            borderRadius: 16,
            overflow: "hidden",
            border: `3.5px solid ${NIB1_COLORS.gold}`,
            boxShadow: `0 26px 56px rgba(0, 0, 0, 0.72), 0 0 ${24 + 28 * bookHighlight}px rgba(212, 180, 117, ${0.18 + 0.25 * bookHighlight})`,
            backgroundColor: "#241914",
          }}
        >
          <Img
            src={staticFile(NIB1_KITAB_ASSETS.coverHusun)}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
        <div
          style={{
            marginTop: 18,
            padding: "8px 26px",
            borderRadius: 999,
            backgroundColor: "rgba(18, 12, 8, 0.86)",
            border: `1.5px solid rgba(212, 180, 117, ${0.45 + 0.4 * bookHighlight})`,
            fontFamily: NIB1_FONTS.serif,
            fontSize: 22,
            fontWeight: 700,
            color: "#FFF5E0",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Al-Hushun Al-Hamidiyah &bull; 1888 M
        </div>
      </div>

      {/* Vignette gelap halus bawah untuk subtitle */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(11,7,5,0.4) 0%, rgba(11,7,5,0) 35%, rgba(11,7,5,0) 68%, rgba(11,7,5,0.78) 100%)",
        }}
      />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.ulama.number}
        sceneLabel={NIB1_SCENES.ulama.label}
        tone="dark"
      />

      {/* Tajuk Editorial */}
      <div
        style={{
          position: "absolute",
          top: 204,
          left: 80,
          right: 80,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 16}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: NIB1_FONTS.sans,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: NIB1_COLORS.flameGold,
          }}
        >
          Akhir Abad ke-19 (1888 M)
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: NIB1_FONTS.serif,
            fontSize: 52,
            fontWeight: 700,
            color: "#FFF7E8",
            textShadow: "0 4px 16px rgba(0,0,0,0.8)",
          }}
        >
          Syaikh Husain al-Jisr
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: NIB1_FONTS.sans,
            fontSize: 25,
            color: "rgba(255, 240, 214, 0.8)",
          }}
        >
          Membedah mukjizat Nabi Ibrahim AS dengan logika sains &amp; ilmu kalam
        </div>
      </div>
    </AbsoluteFill>
  );
};

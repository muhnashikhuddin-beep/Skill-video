import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FullScreenHeader } from "../FullScreenHeader";
import { NIB1_COLORS, NIB1_FONTS, NIB1_MOTION, NIB1_SCENES } from "../theme";

/**
 * Scene 10 — Tantangan Sains Modern & Penutup Part 2 (161.40 -> 173.70s, 369f).
 * Latar biru malam bersih dengan jaringan garis/partikel sains modern bergerak halus,
 * tanpa karakter orang-orangan dan tanpa spotlight kerucut,
 * serta tombol CTA "Lanjut Bahas di Part 2 →" diperbesar & menonjol di tengah di atas subtitle.
 */
const NODES = Array.from({ length: 24 }, (_, i) => ({
  baseX: 80 + random(`s10-nx-${i}`) * 920,
  baseY: 160 + random(`s10-ny-${i}`) * 1440,
  ampX: 20 + random(`s10-nax-${i}`) * 46,
  ampY: 16 + random(`s10-nay-${i}`) * 42,
  freq: 0.012 + random(`s10-nf-${i}`) * 0.018,
  phase: random(`s10-np-${i}`) * Math.PI * 2,
  r: 3 + random(`s10-nr-${i}`) * 4.2,
}));

const LINK_THRESHOLD = 280;

export const Scene10Cliffhanger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB1_SCENES.cliffhanger.startSec + frame / fps;

  const sTitle = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const sCard = spring({
    frame: Math.max(0, Math.round((absSec - 165.94) * fps)),
    fps,
    config: NIB1_MOTION.springCalm,
  });

  const sPart2 = spring({
    frame: Math.max(0, Math.round((absSec - 169.24) * fps)),
    fps,
    config: NIB1_MOTION.springSnappy,
  });

  const ctaPulse = 1 + Math.sin(frame * 0.1) * 0.025;

  const liveNodes = NODES.map((n) => ({
    x: n.baseX + Math.sin(frame * n.freq + n.phase) * n.ampX,
    y: n.baseY + Math.cos(frame * n.freq * 0.9 + n.phase) * n.ampY,
    r: n.r,
  }));

  const edges: Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }> = [];
  for (let i = 0; i < liveNodes.length; i++) {
    for (let j = i + 1; j < liveNodes.length; j++) {
      const dx = liveNodes[i].x - liveNodes[j].x;
      const dy = liveNodes[i].y - liveNodes[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < LINK_THRESHOLD) {
        edges.push({
          x1: liveNodes[i].x,
          y1: liveNodes[i].y,
          x2: liveNodes[j].x,
          y2: liveNodes[j].y,
          opacity: (1 - dist / LINK_THRESHOLD) * 0.36,
        });
      }
    }
  }

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background:
          "linear-gradient(180deg, #07111F 0%, #0D1E35 48%, #102A45 80%, #081220 100%)",
      }}
    >
      {/* Gradasi radial biru modern lembut */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 58% at 50% 45%, rgba(126, 217, 255, 0.18) 0%, rgba(13, 30, 53, 0) 72%)",
        }}
      />

      {/* Jaringan node & garis sains modern */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {edges.map((e, idx) => (
          <line
            key={`e-${idx}`}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="#7ED9FF"
            strokeWidth={1.6}
            opacity={e.opacity}
          />
        ))}
        {liveNodes.map((n, idx) => (
          <g key={`n-${idx}`}>
            <circle cx={n.x} cy={n.y} r={n.r * 2.8} fill="#7ED9FF" opacity={0.14} />
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={idx % 3 === 0 ? "#FFD166" : "#B8ECFF"}
              opacity={0.78}
            />
          </g>
        ))}
      </svg>

      {/* Vignette gelap lembut bawah untuk keterbacaan subtitle */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(7,17,31,0.5) 0%, rgba(7,17,31,0) 35%, rgba(7,17,31,0.65) 80%, rgba(7,17,31,0.88) 100%)",
        }}
      />

      <FullScreenHeader
        sceneNumber={NIB1_SCENES.cliffhanger.number}
        sceneLabel={NIB1_SCENES.cliffhanger.label}
        tone="dark"
      />

      {/* Konten teks atas */}
      <div
        style={{
          position: "absolute",
          top: 255,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: sTitle,
          transform: `translateY(${(1 - sTitle) * 16}px)`,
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
            color: NIB1_COLORS.coolCyan,
          }}
        >
          Tapi Tunggu Dulu...
        </div>
        <div
          style={{
            fontFamily: NIB1_FONTS.serif,
            fontSize: 50,
            fontWeight: 700,
            color: "#FFF9EE",
            lineHeight: 1.26,
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
          }}
        >
          Bagaimana Jika Argumen Itu Dibawa ke Zaman Sekarang?
        </div>

        {absSec >= 165.94 && (
          <div
            style={{
              padding: "26px 30px",
              borderRadius: 22,
              backgroundColor: "rgba(10, 22, 38, 0.86)",
              border: "1.5px solid rgba(126, 217, 255, 0.45)",
              boxShadow: "0 18px 38px rgba(0,0,0,0.42)",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 28,
              fontWeight: 600,
              color: "#E3F4FF",
              lineHeight: 1.45,
              opacity: sCard,
              transform: `translateY(${(1 - sCard) * 16}px)`,
            }}
          >
            Fisikawan &amp; kimiawan modern bisa membalas contoh kunang-kunang
            (bioluminesensi) dan gerak partikel!
          </div>
        )}
      </div>

      {/* Tombol CTA besar & menonjol tepat di tengah layar di atas subtitle */}
      {absSec >= 169.24 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1090,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            opacity: sPart2,
            transform: `scale(${(0.9 + 0.1 * sPart2) * ctaPulse})`,
          }}
        >
          <div
            style={{
              padding: "26px 52px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #FFE082 0%, #FFB733 100%)",
              color: "#1B150A",
              fontFamily: NIB1_FONTS.sans,
              fontSize: 38,
              fontWeight: 800,
              letterSpacing: "-0.01em",
              boxShadow:
                "0 18px 46px rgba(255, 195, 75, 0.36), 0 0 0 4px rgba(255, 224, 130, 0.25)",
            }}
          >
            Lanjut Bahas di Part 2 &rarr;
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

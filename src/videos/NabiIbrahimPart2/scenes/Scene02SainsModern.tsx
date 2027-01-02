import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SCENES } from "../theme";

const NODES = Array.from({ length: 22 }, (_, i) => ({
  baseX: 80 + random(`p2s2-x-${i}`) * 920,
  baseY: 160 + random(`p2s2-y-${i}`) * 1440,
  ampX: 18 + random(`p2s2-ax-${i}`) * 42,
  ampY: 14 + random(`p2s2-ay-${i}`) * 36,
  freq: 0.012 + random(`p2s2-f-${i}`) * 0.018,
  phase: random(`p2s2-p-${i}`) * Math.PI * 2,
  r: 3 + random(`p2s2-r-${i}`) * 3.8,
}));

export const Scene02SainsModern: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.sainsModern.startSec + frame / fps;

  const sTitle = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sAnswer = spring({
    frame: Math.max(0, Math.round((absSec - 21.4) * fps)),
    fps,
    config: NIB2_MOTION.springSnappy,
  });

  const live = NODES.map((n) => ({
    x: n.baseX + Math.sin(frame * n.freq + n.phase) * n.ampX,
    y: n.baseY + Math.cos(frame * n.freq * 0.9 + n.phase) * n.ampY,
    r: n.r,
  }));

  const edges: Array<{ x1: number; y1: number; x2: number; y2: number; op: number }> = [];
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const d = Math.hypot(live[i].x - live[j].x, live[i].y - live[j].y);
      if (d < 270) {
        edges.push({ x1: live[i].x, y1: live[i].y, x2: live[j].x, y2: live[j].y, op: (1 - d / 270) * 0.3 });
      }
    }
  }

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "linear-gradient(180deg, #06101E 0%, #0D1F36 52%, #081322 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 56% at 50% 42%, rgba(92,225,230,0.16) 0%, rgba(13,31,54,0) 72%)",
        }}
      />

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {edges.map((e, idx) => (
          <line key={idx} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#5ce1e6" strokeWidth={1.4} opacity={e.op} />
        ))}
        {live.map((n, idx) => (
          <circle key={idx} cx={n.x} cy={n.y} r={n.r} fill={idx % 3 === 0 ? "#FFD166" : "#9BEEFF"} opacity={0.72} />
        ))}
      </svg>

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(6,16,30,0.4) 0%, rgba(6,16,30,0) 40%, rgba(6,16,30,0.82) 100%)",
        }}
      />

      <SceneHeader
        sceneNumber={NIB2_SCENES.sainsModern.number}
        sceneLabel={NIB2_SCENES.sainsModern.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 265,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          opacity: sTitle,
          transform: `translateY(${(1 - sTitle) * 16}px)`,
        }}
      >
        <div
          style={{
            fontFamily: NIB2_FONTS.sans,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: NIB2_COLORS.coolCyan,
          }}
        >
          Mari Kita Jujur...
        </div>
        <div
          style={{
            fontFamily: NIB2_FONTS.serif,
            fontSize: 48,
            fontWeight: 700,
            lineHeight: 1.28,
            color: "#FFF9EE",
            textShadow: "0 4px 16px rgba(0,0,0,0.75)",
          }}
        >
          Bukannya Fisika &amp; Kimia Modern Bisa Membalas Dua Contoh Tadi?
        </div>

        <div style={{ display: "flex", gap: 18, marginTop: 6 }}>
          {["Kunang-Kunang", "Gerak Partikel"].map((chip, i) => (
            <div
              key={i}
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(92, 225, 230, 0.14)",
                border: "1.5px solid rgba(92, 225, 230, 0.45)",
                fontFamily: NIB2_FONTS.sans,
                fontSize: 24,
                fontWeight: 700,
                color: "#D9F9FC",
              }}
            >
              {chip}
            </div>
          ))}
        </div>

        {absSec >= 21.4 && (
          <div
            style={{
              marginTop: 28,
              padding: "32px 34px",
              borderRadius: 24,
              backgroundColor: "rgba(11, 25, 44, 0.9)",
              border: "2px solid rgba(92, 225, 230, 0.55)",
              borderLeft: `8px solid ${NIB2_COLORS.yellowActive}`,
              boxShadow: "0 20px 46px rgba(0,0,0,0.45)",
              opacity: sAnswer,
              transform: `translateY(${(1 - sAnswer) * 18}px)`,
            }}
          >
            <div
              style={{
                fontFamily: NIB2_FONTS.sans,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: NIB2_COLORS.yellowActive,
              }}
            >
              Jawabannya: Iya!
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: NIB2_FONTS.serif,
                fontSize: 38,
                fontWeight: 700,
                color: "#FFFDF8",
                lineHeight: 1.32,
              }}
            >
              Di Level Mekanisme Teknis, Sains Modern Bisa Menjawabnya
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader } from "../Background";
import { NIB2_COLORS, NIB2_FONTS, NIB2_MOTION, NIB2_SCENES } from "../theme";

export const Scene06Konstanta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absSec = NIB2_SCENES.konstanta.startSec + frame / fps;

  const sHead = spring({ frame: Math.max(0, frame - 4), fps, config: NIB2_MOTION.springCalm });
  const sLimit = spring({ frame: Math.max(0, Math.round((absSec - 97.2) * fps)), fps, config: NIB2_MOTION.springSnappy });

  const pills = [
    { label: "Hukum Termodinamika", sec: 79.8 },
    { label: "Gaya Elektromagnetik", sec: 81.7 },
    { label: "Struktur Elektron O₂", sec: 83.3 },
    { label: "Konstanta Dasar Fisika", sec: 90.7 },
  ];

  const a1 = frame * 0.04;
  const a2 = -frame * 0.032 + 1.2;
  const a3 = frame * 0.028 + 2.4;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "linear-gradient(180deg, #07111F 0%, #102038 52%, #08121E 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 48% at 50% 60%, rgba(92,225,230,0.16) 0%, rgba(16,32,56,0) 72%)",
        }}
      />

      {/* Orbital atom / konstanta fisika SVG */}
      <svg
        width={620}
        height={620}
        viewBox="-310 -310 620 620"
        style={{
          position: "absolute",
          left: 230,
          top: 690,
          opacity: 0.72,
          pointerEvents: "none",
        }}
      >
        <circle cx={0} cy={0} r={28} fill="#FFD166" opacity={0.28} />
        <circle cx={0} cy={0} r={14} fill="#FFE99E" />
        {[0, 60, -60].map((deg, idx) => {
          const ang = idx === 0 ? a1 : idx === 1 ? a2 : a3;
          const ex = Math.cos(ang) * 210;
          const ey = Math.sin(ang) * 78;
          return (
            <g key={idx} transform={`rotate(${deg})`}>
              <ellipse cx={0} cy={0} rx={210} ry={78} fill="none" stroke="#5ce1e6" strokeWidth={2} opacity={0.45} />
              <circle cx={ex} cy={ey} r={10} fill="#9BEEFF" />
              <circle cx={ex} cy={ey} r={22} fill="#5ce1e6" opacity={0.22} />
            </g>
          );
        })}
      </svg>

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "linear-gradient(180deg, rgba(7,17,31,0.35) 0%, rgba(7,17,31,0) 40%, rgba(7,17,31,0.84) 100%)",
        }}
      />

      <SceneHeader
        sceneNumber={NIB2_SCENES.konstanta.number}
        sceneLabel={NIB2_SCENES.konstanta.label}
        tone="dark"
      />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          opacity: sHead,
        }}
      >
        <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 23, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: NIB2_COLORS.coolCyan }}>
          Pertanyaan Lebih Dalam
        </div>
        <div style={{ fontFamily: NIB2_FONTS.serif, fontSize: 44, fontWeight: 700, color: "#FFF8EB", lineHeight: 1.28 }}>
          Kenapa Aturan Fisika Harus Persis Seperti Itu?
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 8 }}>
          {pills.map((p, idx) =>
            absSec >= p.sec ? (
              <div
                key={idx}
                style={{
                  padding: "12px 22px",
                  borderRadius: 14,
                  backgroundColor: "rgba(92,225,230,0.14)",
                  border: "1.5px solid rgba(92,225,230,0.45)",
                  fontFamily: NIB2_FONTS.sans,
                  fontSize: 23,
                  fontWeight: 700,
                  color: "#E3FAFC",
                }}
              >
                {p.label}
              </div>
            ) : null
          )}
        </div>
      </div>

      {absSec >= 97.2 && (
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 1090,
            padding: "28px 32px",
            borderRadius: 22,
            backgroundColor: "rgba(10, 22, 38, 0.92)",
            border: `2px solid ${NIB2_COLORS.yellowActive}`,
            boxShadow: "0 18px 42px rgba(0,0,0,0.5)",
            textAlign: "center",
            opacity: sLimit,
            transform: `scale(${0.94 + 0.06 * sLimit})`,
          }}
        >
          <div style={{ fontFamily: NIB2_FONTS.sans, fontSize: 21, fontWeight: 800, color: NIB2_COLORS.yellowActive, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Batas Sains Modern
          </div>
          <div style={{ marginTop: 8, fontFamily: NIB2_FONTS.serif, fontSize: 33, fontWeight: 700, color: "#FFFDF8", lineHeight: 1.35 }}>
            Mencatat Fakta yang Diamati &bull; Tidak Menjawab Siapa Penetapnya
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanonicalCharacter } from "../components/CanonicalCharacter";
import { FullScreenHeader } from "../FullScreenHeader";
import {
  AP6_ARABIC_STYLE,
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SAFE_ZONE,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 05 — Kabar untuk Ammar Full Layar (50.80 -> 63.30s, 375 frames).
 * Tanpa background kertas lucek: suasana fajar perkemahan Badar penuh 1080×1920,
 * menggunakan aset kanonis ammar.svg.
 * Adab: tidak menggambarkan sosok Rasulullah ﷺ.
 */
export const Scene05Kabar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, AP6_MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  const quoteSpring = spring({
    frame: frame - 162,
    fps,
    config: AP6_MOTION.springCalm,
  });
  const lookUpProgress = interpolate(frame, [150, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: AP6_MOTION.easeInOut,
  });
  const transSpring = spring({
    frame: frame - 252,
    fps,
    config: AP6_MOTION.springCalm,
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #21342D 0%, #445749 32%, #C9A978 66%, #E2C591 100%)",
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Langit fajar, bulan sabit, tenda perkemahan Badar, & rumput gurun full-screen */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <path
          d="M 185 520 A 42 42 0 1 0 227 574 A 34 34 0 1 1 185 520 Z"
          fill="#F6E9C8"
          opacity={0.78 - lookUpProgress * 0.25}
        />
        <circle cx={755} cy={700} r={290} fill="#F7DF9C" opacity={0.2 + lookUpProgress * 0.34} />
        <circle cx={755} cy={700} r={170} fill="#F8E7B2" opacity={0.24 + lookUpProgress * 0.3} />

        {/* Bukit jauh gelap */}
        <path
          d="M 0 1080 Q 220 940 490 1020 T 1080 960 L 1080 1920 L 0 1920 Z"
          fill="#5C4E3D"
          opacity={0.55}
        />

        {/* Tenda perkemahan Muslim di kejauhan */}
        {[
          { x: 640, y: 1050, s: 1.3 },
          { x: 800, y: 1040, s: 1.55 },
          { x: 965, y: 1062, s: 1.2 },
        ].map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`} opacity={0.75}>
            <polygon points="0,-46 -50,12 50,12" fill="#43362B" />
            <polygon points="0,-46 -12,12 12,12" fill="#63513F" />
            <line x1={0} y1={-56} x2={0} y2={-46} stroke="#C8A96B" strokeWidth={3} />
          </g>
        ))}

        {/* Hamparan pasir bawah */}
        <path
          d="M 0 1180 Q 320 1110 660 1170 T 1080 1130 L 1080 1920 L 0 1920 Z"
          fill="#DFC99D"
        />

        {/* Rumpun rumput gurun bergoyang */}
        {[110, 560, 940].map((gx, idx) => {
          const sway = Math.sin(frame * 0.06 + idx * 1.4) * 8;
          return (
            <g key={gx} transform={`translate(${gx} 1230)`} opacity={0.55}>
              <path d={`M 0 0 Q ${-10 + sway} -28 ${-18 + sway} -46`} fill="none" stroke={AP6_COLORS.accent} strokeWidth={4} strokeLinecap="round" />
              <path d={`M 0 0 Q ${5 + sway * 0.8} -34 ${3 + sway} -56`} fill="none" stroke={AP6_COLORS.accent} strokeWidth={4} strokeLinecap="round" />
              <path d={`M 0 0 Q ${16 + sway * 0.6} -24 ${24 + sway} -38`} fill="none" stroke={AP6_COLORS.robeBrown} strokeWidth={3} strokeLinecap="round" />
            </g>
          );
        })}

        {/* Partikel cahaya hangat melayang naik */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const py = 1040 - ((frame * 1.1 + i * 62) % 420);
          const px = 560 + i * 56 + Math.sin(frame * 0.05 + i) * 18;
          return (
            <circle key={i} cx={px} cy={py} r={3.5 + (i % 3)} fill="#FFF1C2" opacity={0.28 + lookUpProgress * 0.48} />
          );
        })}

        {/* Simbol pelepah daun / kenangan Ibunda Sumayyah */}
        {lookUpProgress > 0.1 && (
          <g transform={`translate(755 ${760 - lookUpProgress * 75})`} opacity={lookUpProgress * 0.92}>
            <path d="M 0 46 Q -8 -14 22 -56" fill="none" stroke={AP6_COLORS.accent} strokeWidth={5} strokeLinecap="round" />
            <path d="M 1 14 Q -28 2 -38 -20 Q -14 -15 4 2" fill={AP6_COLORS.accent} />
            <path d="M 10 -18 Q 40 -26 50 -46 Q 26 -42 9 -24" fill={AP6_COLORS.accent} />
          </g>
        )}
      </svg>

      {/* Header & judul atas */}
      <FullScreenHeader
        sceneNumber={AP6_SCENES.kabar.number}
        sceneLabel={AP6_SCENES.kabar.label}
        sceneStartFrame={AP6_SCENES.kabar.from}
        tone="light-text"
      >
        <div
          style={{
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 14}px)`,
          }}
        >
          <span
            style={{
              fontFamily: AP6_FONTS.sans,
              fontSize: AP6_FONT_SIZES.kicker,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#F5DE9D",
            }}
          >
            Kabar dari Nabi{" "}
            <span style={{ fontFamily: AP6_FONTS.arabic, fontSize: "1.3em" }}>ﷺ</span>{" "}
            · Seusai Badar
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: AP6_FONTS.serif,
              fontSize: AP6_FONT_SIZES.title,
              fontWeight: 700,
              color: "#FFF9EC",
              lineHeight: 1.15,
            }}
          >
            Balasan untuk{" "}
            <span style={{ color: "#F4D37C" }}>Ibunda Sumayyah</span>
          </h2>
        </div>
      </FullScreenHeader>

      {/* Karakter kanonis Ammar bin Yasir */}
      <div style={{ position: "absolute", left: 165, bottom: 725 }}>
        <CanonicalCharacter
          id="ammar"
          height={600}
          flipX={-1}
          tiltDeg={-lookUpProgress * 4}
          bobY={Math.sin(frame * 0.08) * 3.5}
        />
      </div>

      {/* Kartu Kutipan Arab RTL satu baris */}
      <div
        style={{
          position: "absolute",
          left: AP6_SAFE_ZONE.left,
          right: AP6_SAFE_ZONE.right,
          bottom: AP6_SAFE_ZONE.bottom + 90,
          padding: "36px 34px",
          borderRadius: 24,
          backgroundColor: "rgba(253, 252, 249, 0.96)",
          border: `2.5px solid ${AP6_COLORS.highlight}`,
          textAlign: "center",
          opacity: quoteSpring,
          transform: `translateY(${(1 - quoteSpring) * 18}px)`,
        }}
      >
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 70,
            fontWeight: 700,
            color: AP6_COLORS.text,
            lineHeight: 1.72,
          }}
        >
          قَتَلَ اللَّهُ قَاتِلَ أُمِّكَ
        </div>

        <div
          style={{
            marginTop: 10,
            fontFamily: AP6_FONTS.sans,
            fontSize: 22,
            color: AP6_COLORS.textSecondary,
          }}
        >
          Ath-Thabaqat al-Kubra (Ibnu Sa‘ad) · Al-Isti‘ab · Al-Isabah
        </div>

        {transSpring > 0.02 && (
          <div
            style={{
              marginTop: 16,
              paddingTop: 14,
              borderTop: `1.5px solid ${AP6_COLORS.border}`,
              fontFamily: AP6_FONTS.serif,
              fontSize: 34,
              fontStyle: "italic",
              color: AP6_COLORS.accent,
              opacity: transSpring,
            }}
          >
            “Allah telah membunuh pembunuh ibumu.”
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

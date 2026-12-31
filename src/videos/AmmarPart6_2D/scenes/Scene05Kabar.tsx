import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Companion2D } from "../components/Companion2D";
import { SceneFrame } from "../SceneFrame";
import {
  AP6_ARABIC_STYLE,
  AP6_COLORS,
  AP6_FONT_SIZES,
  AP6_FONTS,
  AP6_MOTION,
  AP6_SCENES,
} from "../theme";

/**
 * Scene 05 — Kabar untuk Ammar (50.80 -> 63.30s, 375 frames).
 * Adab visual: tidak menggambarkan sosok Rasulullah ﷺ. Cahaya fajar hangat
 * menerangi Ammar yang perlahan menengadah tenang saat lafaz Arab tampil.
 */
export const Scene05Kabar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: AP6_MOTION.springCalm });
  // Local 168 = 56.40s ("قَتَلَ اللَّهُ قَاتِلَ أُمِّكَ")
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
  // Local 256 = 59.35s ("Artinya: Allah telah membunuh pembunuh ibumu")
  const transSpring = spring({
    frame: frame - 252,
    fps,
    config: AP6_MOTION.springCalm,
  });

  const blink = (frame >= 70 && frame <= 74) || (frame >= 245 && frame <= 249) ? 1 : 0;

  return (
    <SceneFrame
      sceneNumber={AP6_SCENES.kabar.number}
      sceneLabel={AP6_SCENES.kabar.label}
      sceneStartFrame={AP6_SCENES.kabar.from}
      sceneDurationInFrames={AP6_SCENES.kabar.durationInFrames}
      align="space-between"
    >
      {/* Judul atas */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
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
            color: AP6_COLORS.highlightText,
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
            color: AP6_COLORS.text,
            lineHeight: 1.15,
          }}
        >
          Balasan untuk <span style={{ color: AP6_COLORS.accent }}>Ibunda Sumayyah</span>
        </h2>
      </div>

      {/* Panggung Ammar menengadah ke arah fajar perkemahan Badar */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 495,
          borderRadius: 22,
          overflow: "hidden",
          border: `2px solid ${AP6_COLORS.borderStrong}`,
          background:
            "linear-gradient(180deg, #2D4039 0%, #556658 34%, #C9A978 72%, #E5C896 100%)",
          marginTop: 18,
        }}
      >
        {/* Langit fajar, siluet perbukitan gelap, tenda jauh, & cahaya */}
        <svg
          width={920}
          height={495}
          viewBox="0 0 920 495"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Bulan sabit lembut memudar saat fajar */}
          <path
            d="M 148 76 A 28 28 0 1 0 176 112 A 22 22 0 1 1 148 76 Z"
            fill="#F6E9C8"
            opacity={0.78 - lookUpProgress * 0.25}
          />
          {/* Cahaya fajar naik di kanan */}
          <circle
            cx={640}
            cy={185}
            r={205}
            fill="#F7DF9C"
            opacity={0.22 + lookUpProgress * 0.36}
          />
          <circle
            cx={640}
            cy={185}
            r={118}
            fill="#F8E7B2"
            opacity={0.24 + lookUpProgress * 0.3}
          />

          {/* Bukit jauh berlapis warna berbeda dari adegan lain */}
          <path
            d="M 0 360 Q 170 280 390 326 T 920 296 L 920 495 L 0 495 Z"
            fill="#665845"
            opacity={0.55}
          />

          {/* Siluet tenda perkemahan Muslim di kejauhan */}
          {[
            { x: 540, y: 340, s: 1.0 },
            { x: 655, y: 334, s: 1.18 },
            { x: 790, y: 348, s: 0.92 },
          ].map((t, i) => (
            <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`} opacity={0.72}>
              <polygon points="0,-46 -50,12 50,12" fill="#473A2E" />
              <polygon points="0,-46 -12,12 12,12" fill="#63513F" />
              <line x1={0} y1={-54} x2={0} y2={-46} stroke="#C8A96B" strokeWidth={3} />
            </g>
          ))}

          {/* Hamparan pasir fajar */}
          <path
            d="M 0 392 Q 260 356 540 384 T 920 366 L 920 495 L 0 495 Z"
            fill="#DFCA9F"
          />
          <line x1={0} y1={482} x2={920} y2={482} stroke={AP6_COLORS.text} strokeWidth={2} opacity={0.25} />

          {/* Rumpun rumput gurun bergoyang pelan */}
          {[96, 460, 820].map((gx, idx) => {
            const sway = Math.sin(frame * 0.06 + idx * 1.4) * 6;
            return (
              <g key={gx} transform={`translate(${gx} 465)`} opacity={0.55}>
                <path d={`M 0 0 Q ${-8 + sway} -20 ${-14 + sway} -34`} fill="none" stroke={AP6_COLORS.accent} strokeWidth={3} strokeLinecap="round" />
                <path d={`M 0 0 Q ${4 + sway * 0.8} -24 ${2 + sway} -42`} fill="none" stroke={AP6_COLORS.accent} strokeWidth={3} strokeLinecap="round" />
                <path d={`M 0 0 Q ${12 + sway * 0.6} -18 ${18 + sway} -28`} fill="none" stroke={AP6_COLORS.robeBrown} strokeWidth={2.5} strokeLinecap="round" />
              </g>
            );
          })}

          {/* Partikel cahaya hangat melayang naik */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const py = 360 - ((frame * 0.9 + i * 48) % 260);
            const px = 490 + i * 48 + Math.sin(frame * 0.05 + i) * 14;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={2.8 + (i % 3)}
                fill="#FFF1C2"
                opacity={0.25 + lookUpProgress * 0.45}
              />
            );
          })}

          {/* Simbol pelepah daun / kenangan Ibunda Sumayyah terangkat lembut */}
          {lookUpProgress > 0.1 && (
            <g
              transform={`translate(640 ${210 - lookUpProgress * 55})`}
              opacity={lookUpProgress * 0.85}
            >
              <path
                d="M 0 38 Q -6 -10 18 -46"
                fill="none"
                stroke={AP6_COLORS.accent}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <path
                d="M 1 12 Q -22 2 -30 -16 Q -10 -12 3 2"
                fill={AP6_COLORS.accent}
              />
              <path
                d="M 8 -14 Q 32 -20 40 -36 Q 20 -34 7 -20"
                fill={AP6_COLORS.accent}
              />
            </g>
          )}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 165,
            bottom: 18,
          }}
        >
          <Companion2D
            role="ammar"
            pose="look-up"
            cycleRad={frame * 0.08}
            blink={blink}
            lookUpProgress={lookUpProgress}
            width={275}
          />
        </div>
      </div>

      {/* Kartu Kutipan Arab RTL satu baris */}
      <div
        style={{
          marginTop: 22,
          padding: "32px 30px",
          borderRadius: 22,
          backgroundColor: AP6_COLORS.surface,
          border: `2px solid ${AP6_COLORS.highlight}`,
          textAlign: "center",
          opacity: quoteSpring,
          transform: `translateY(${(1 - quoteSpring) * 18}px)`,
        }}
      >
        <div
          dir="rtl"
          style={{
            ...AP6_ARABIC_STYLE,
            fontSize: 66,
            fontWeight: 700,
            color: AP6_COLORS.text,
            lineHeight: 1.75,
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
              fontSize: 32,
              fontStyle: "italic",
              color: AP6_COLORS.accent,
              opacity: transSpring,
            }}
          >
            “Allah telah membunuh pembunuh ibumu.”
          </div>
        )}
      </div>
    </SceneFrame>
  );
};

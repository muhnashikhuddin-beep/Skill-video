import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import {
  CHAPTER2_CARDS,
  CHAPTER2_FOOTER,
  CHAPTER2_LABEL,
  CHAPTER2_TITLE,
  LessonCardData,
  SURAH_ANKABUT,
} from "../../data/bilal-timeline";
import { WarmCreamPaperBackground } from "./WarmCreamPaperBackground";

const EditorialCard: React.FC<{
  card: LessonCardData;
  currentTimeSec: number;
  sansFont: string;
  amiriFont: string;
}> = ({ card, currentTimeSec, sansFont, amiriFont }) => {
  const prog = interpolate(
    currentTimeSec,
    [card.appearAt, card.appearAt + 0.55],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const translateY = interpolate(prog, [0, 1], [26, 0]);

  return (
    <div
      style={{
        opacity: prog,
        transform: `translateY(${translateY}px)`,
        backgroundColor: "#FAF7F0",
        borderRadius: 22,
        border: "1px solid rgba(112, 92, 68, 0.14)",
        boxShadow:
          "0 10px 28px rgba(72, 54, 34, 0.06), 0 2px 6px rgba(72, 54, 34, 0.04)",
        padding: "32px 36px",
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 24,
      }}
    >
      {/* Lencana angka di kiri */}
      <div
        style={{
          width: 60,
          height: 60,
          minWidth: 60,
          borderRadius: 16,
          backgroundColor: "#EFE7D6",
          border: "1px solid rgba(112, 92, 68, 0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: sansFont,
          fontSize: 24,
          fontWeight: 800,
          color: "#5C4730",
          letterSpacing: "0.02em",
          marginTop: 2,
        }}
      >
        {card.number}
      </div>

      {/* Konten kartu: baris atas judul + Arab, baris bawah deskripsi */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: 24,
            flexWrap: "nowrap",
          }}
        >
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.24,
              color: "#2C221A",
              flex: "1 1 auto",
            }}
          >
            {card.title}
          </div>
          <div
            dir="rtl"
            style={{
              fontFamily: amiriFont,
              fontSize: 32,
              fontWeight: 700,
              lineHeight: 1.45,
              color: "#6E5233",
              textAlign: "right",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {card.arabic}
          </div>
        </div>

        <div
          style={{
            fontFamily: sansFont,
            fontSize: 25,
            fontWeight: 400,
            lineHeight: 1.48,
            color: "#544538",
          }}
        >
          {card.description}
        </div>
      </div>
    </div>
  );
};

const SurahAnkabutOverlay: React.FC<{
  currentTimeSec: number;
  sansFont: string;
  amiriFont: string;
}> = ({ currentTimeSec, sansFont, amiriFont }) => {
  if (
    currentTimeSec < SURAH_ANKABUT.start ||
    currentTimeSec > SURAH_ANKABUT.end
  ) {
    return null;
  }

  const fadeIn = interpolate(
    currentTimeSec,
    [SURAH_ANKABUT.start, SURAH_ANKABUT.start + 0.5],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const fadeOut = interpolate(
    currentTimeSec,
    [SURAH_ANKABUT.end - 0.5, SURAH_ANKABUT.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    }
  );
  const alpha = Math.min(fadeIn, fadeOut);
  const cardSlide = interpolate(fadeIn, [0, 1], [18, 0]);

  const arabicProg = interpolate(
    currentTimeSec,
    [SURAH_ANKABUT.start + 0.35, SURAH_ANKABUT.arabicStart + 0.6],
    [0.25, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const transProg = interpolate(
    currentTimeSec,
    [SURAH_ANKABUT.translationStart, SURAH_ANKABUT.translationStart + 0.65],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: 430,
        bottom: 240,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: alpha,
        zIndex: 15,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          backgroundColor: "#FAF7F0",
          borderRadius: 28,
          border: "1px solid rgba(112, 92, 68, 0.2)",
          boxShadow:
            "0 24px 60px rgba(72, 54, 34, 0.14), 0 4px 14px rgba(72, 54, 34, 0.06)",
          padding: "56px 52px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 36,
          transform: `translateY(${cardSlide}px)`,
        }}
      >
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#7A634A",
          }}
        >
          {SURAH_ANKABUT.label}
        </div>

        <div
          dir="rtl"
          style={{
            fontFamily: amiriFont,
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.95,
            color: "#2C221A",
            opacity: arabicProg,
            unicodeBidi: "isolate",
          }}
        >
          {SURAH_ANKABUT.arabic}
        </div>

        <div
          style={{
            width: 96,
            height: 2,
            backgroundColor: "rgba(138, 107, 68, 0.35)",
            opacity: transProg,
          }}
        />

        <div
          style={{
            fontFamily: sansFont,
            fontSize: 30,
            fontWeight: 400,
            fontStyle: "italic",
            lineHeight: 1.55,
            color: "#4E3F31",
            opacity: transProg,
            transform: `translateY(${interpolate(transProg, [0, 1], [10, 0])}px)`,
            maxWidth: 780,
          }}
        >
          {SURAH_ANKABUT.translation}
        </div>
      </div>
    </div>
  );
};

/**
 * Tata letak tetap (persistent layout) Chapter 2: Fiqhus Sirah.
 * - CUKUP SATU label chapter di kiri atas (kapital, kecil, cokelat keabu-abuan).
 * - TANPA teks header di kanan atas, TANPA pill badge di atas judul.
 * - Footer sumber rujukan tetap terlihat di bawah.
 */
export const Chapter2EditorialView: React.FC<{
  currentTimeSec: number;
  sansFont: string;
  amiriFont: string;
}> = ({ currentTimeSec, sansFont, amiriFont }) => {
  const headerFade = interpolate(currentTimeSec, [64.0, 64.65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const cardsDim =
    currentTimeSec < SURAH_ANKABUT.start
      ? 1
      : currentTimeSec <= SURAH_ANKABUT.end
        ? interpolate(
            currentTimeSec,
            [SURAH_ANKABUT.start, SURAH_ANKABUT.start + 0.4],
            [1, 0.14],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(
            currentTimeSec,
            [SURAH_ANKABUT.end, SURAH_ANKABUT.end + 0.45],
            [0.14, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

  return (
    <AbsoluteFill>
      <WarmCreamPaperBackground />

      {/* Header kiri atas — HANYA SATU label, tanpa kanan atas, tanpa pill badge */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 132,
          opacity: headerFade,
          transform: `translateY(${interpolate(headerFade, [0, 1], [12, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#7B6D5D",
            marginBottom: 20,
          }}
        >
          {CHAPTER2_LABEL}
        </div>

        <div
          style={{
            fontFamily: sansFont,
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            color: "#261E18",
          }}
        >
          {CHAPTER2_TITLE}
        </div>
      </div>

      {/* Area tengah: 3 kartu persegi panjang sudut membulat */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 470,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: cardsDim,
        }}
      >
        {CHAPTER2_CARDS.map((card) => (
          <EditorialCard
            key={card.id}
            card={card}
            currentTimeSec={currentTimeSec}
            sansFont={sansFont}
            amiriFont={amiriFont}
          />
        ))}
      </div>

      {/* Overlay Kartu Ayat Surah al-'Ankabut Ayat 2 */}
      <SurahAnkabutOverlay
        currentTimeSec={currentTimeSec}
        sansFont={sansFont}
        amiriFont={amiriFont}
      />

      {/* Footer tetap di bawah Chapter 2 */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 118,
          fontFamily: sansFont,
          fontSize: 22,
          fontWeight: 500,
          color: "#6E5F4F",
          textAlign: "left",
          opacity: headerFade,
          zIndex: 20,
        }}
      >
        {CHAPTER2_FOOTER}
      </div>
    </AbsoluteFill>
  );
};

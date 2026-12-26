import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

interface ReferenceEntry {
  title: string;
  author: string;
  extraTitle?: string;
  extraAuthor?: string;
  note?: string;
}

const REFERENCE_LIST: ReferenceEntry[] = [
  {
    title: "Ar-Rahiq al-Makhtum",
    author: "Shafiyyurrahman al-Mubarakfuri",
    note: "(hlm. edisi al-'Ilmiyyah)",
  },
  {
    title: "Rahmatan lil 'Alamin",
    author: "Muhammad Sulaiman al-Manshurfuri",
  },
  {
    title: "As-Sirah an-Nabawiyyah",
    author: "Ibnu Hisyam",
  },
  {
    title: "Fath al-Bari",
    author: "Ibnu Hajar al-Asqalani",
    extraTitle: "ar-Raudh al-Unuf",
    extraAuthor: "as-Suhaili",
  },
  {
    title: "At-Tarikh al-Qawim",
    author: "Muhammad Thahir al-Kurdi",
  },
  {
    title: "Al-Minah al-Makkiyyah",
    author: "Ibnu Hajar al-Haitami",
  },
  {
    title: "Al-Lu'lu' al-Maknun",
    author: "Musa bin Rasyid al-'Azimi",
  },
  {
    title: "Thariq al-Hijrah an-Nabawiyyah",
    author: "Abdul Quddus al-Anshari",
  },
];

/**
 * Layar penutup tenang Rujukan Utama di atas 20-penutup-sunrise-oasis.png
 * dengan overlay gelap hangat rgba(14, 16, 18, 0.74).
 */
export const ReferencesEndCard: React.FC<{
  startSec: number;
  currentTimeSec: number;
  fontFamily: string;
}> = ({ startSec, currentTimeSec, fontFamily }) => {
  if (currentTimeSec < startSec) return null;

  const overlayAlpha = interpolate(
    currentTimeSec,
    [startSec, startSec + 0.4],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const headerProg = interpolate(
    currentTimeSec,
    [startSec + 0.08, startSec + 0.42],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const noteProg = interpolate(
    currentTimeSec,
    [startSec + 0.65, startSec + 1.05],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(14, 16, 18, ${0.74 * overlayAlpha})`,
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 130,
          top: 180,
          bottom: 260,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          fontFamily,
          textAlign: "left",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#E9F54B",
            opacity: headerProg,
            transform: `translateY(${interpolate(headerProg, [0, 1], [10, 0])}px)`,
            textShadow: "0 2px 10px rgba(0,0,0,0.65)",
            marginBottom: 14,
          }}
        >
          RUJUKAN PENANGGALAN &amp; KISAH
        </div>

        {/* Garis tipis aksen horizontal */}
        <div
          style={{
            width: 64,
            height: 2,
            backgroundColor: "#E9F54B",
            opacity: headerProg,
            marginBottom: 28,
          }}
        />

        {/* Daftar 8 rujukan kitab */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            width: "100%",
          }}
        >
          {REFERENCE_LIST.map((ref, idx) => {
            const itemStart = startSec + 0.12 + idx * 0.085;
            const p = interpolate(
              currentTimeSec,
              [itemStart, itemStart + 0.28],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );
            return (
              <div
                key={ref.title}
                style={{
                  fontSize: 25,
                  fontWeight: 400,
                  lineHeight: 1.48,
                  color: "#F6F1E7",
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [8, 0])}px)`,
                  textShadow: "0 2px 10px rgba(0,0,0,0.7)",
                }}
              >
                <em style={{ fontStyle: "italic", fontWeight: 600 }}>
                  {ref.title}
                </em>{" "}
                — {ref.author}
                {ref.extraTitle && (
                  <>
                    {" "}
                    &amp;{" "}
                    <em style={{ fontStyle: "italic", fontWeight: 600 }}>
                      {ref.extraTitle}
                    </em>{" "}
                    — {ref.extraAuthor}
                  </>
                )}
                {ref.note && (
                  <>
                    {" "}
                    <em
                      style={{
                        fontStyle: "italic",
                        color: "rgba(246, 241, 231, 0.82)",
                      }}
                    >
                      {ref.note}
                    </em>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Catatan kaki perbedaan riwayat */}
        <div
          style={{
            marginTop: 28,
            fontSize: 20,
            fontWeight: 400,
            lineHeight: 1.45,
            color: "rgba(246, 241, 231, 0.68)",
            opacity: noteProg,
            transform: `translateY(${interpolate(noteProg, [0, 1], [8, 0])}px)`,
            textShadow: "0 2px 8px rgba(0,0,0,0.72)",
          }}
        >
          Catatan: Terdapat perbedaan riwayat sejarawan mengenai tanggal tiba di
          Quba/Madinah (2, 8, atau 12 Rabiul Awal) serta lama menetap di Quba.
        </div>
      </div>
    </AbsoluteFill>
  );
};

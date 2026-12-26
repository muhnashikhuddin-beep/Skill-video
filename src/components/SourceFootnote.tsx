import React from "react";
import { Easing, interpolate } from "remotion";

export interface SourceFootnoteItem {
  id: string;
  anchorPhrase: string;
  start: number;
  end: number;
  /** Segmen teks; `italic: true` untuk judul kitab. */
  parts: Array<{ text: string; italic?: boolean }>;
}

const FADE_SEC = 0.25;

/**
 * Micro-teks rujukan kitab editorial minimalis di kiri bawah safe zone
 * (tanpa kotak latar, tanpa border, tanpa ikon, bukan badge/pill).
 * Otomatis tersembunyi saat kartu ayat Al-Qur'an aktif.
 */
export const SourceFootnote: React.FC<{
  items: SourceFootnoteItem[];
  currentTimeSec: number;
  fontFamily: string;
  hidden?: boolean;
}> = ({ items, currentTimeSec, fontFamily, hidden = false }) => {
  if (hidden) return null;

  const active = items.find(
    (item) => currentTimeSec >= item.start && currentTimeSec <= item.end
  );
  if (!active) return null;

  const fadeIn = interpolate(
    currentTimeSec,
    [active.start, active.start + FADE_SEC],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const fadeOut = interpolate(
    currentTimeSec,
    [Math.max(active.start + FADE_SEC, active.end - FADE_SEC), active.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    }
  );

  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(fadeIn, [0, 1], [6, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 130,
        bottom: 248,
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 12,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 21,
          fontWeight: 500,
          lineHeight: 1.32,
          color: "rgba(246, 241, 231, 0.78)",
          textShadow: "0 2px 8px rgba(0, 0, 0, 0.75)",
          textAlign: "left",
        }}
      >
        {active.parts.map((part, idx) =>
          part.italic ? (
            <em key={idx} style={{ fontStyle: "italic" }}>
              {part.text}
            </em>
          ) : (
            <span key={idx}>{part.text}</span>
          )
        )}
      </div>
    </div>
  );
};

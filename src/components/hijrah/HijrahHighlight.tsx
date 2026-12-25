import React from "react";

export type HighlightCategory = "place" | "event" | "name";

export interface HighlightRule {
  phrase: string;
  category: HighlightCategory;
}

export const CATEGORY_STYLES: Record<
  HighlightCategory,
  {
    color: string;
    bg: string;
    border: string;
    label: string;
  }
> = {
  place: {
    color: "#F5B041",
    bg: "rgba(245, 176, 65, 0.16)",
    border: "rgba(245, 176, 65, 0.55)",
    label: "Tempat",
  },
  event: {
    color: "#5DADE2",
    bg: "rgba(93, 173, 226, 0.16)",
    border: "rgba(232, 223, 202, 0.45)",
    label: "Peristiwa",
  },
  name: {
    color: "#58D68D",
    bg: "rgba(88, 214, 141, 0.15)",
    border: "rgba(88, 214, 141, 0.5)",
    label: "Tokoh",
  },
};

/**
 * Daftar istilah baku yang di-highlight otomatis di teks berjalan.
 * Diurutkan dari frasa terpanjang ke terpendek agar pencocokan selalu akurat.
 */
export const HIGHLIGHT_RULES: HighlightRule[] = [
  // Tempat penting (#F5B041)
  { phrase: "rumah Abu Ayyub al-Anshari", category: "place" },
  { phrase: "Kemah Ummu Ma'bad", category: "place" },
  { phrase: "Darun Nadwah", category: "place" },
  { phrase: "Masjid Quba", category: "place" },
  { phrase: "Gua Tsur", category: "place" },
  { phrase: "mulut gua", category: "place" },
  { phrase: "pesisir", category: "place" },
  { phrase: "Madinah", category: "place" },
  { phrase: "Makkah", category: "place" },
  { phrase: "Quba", category: "place" },

  // Nama penting (#58D68D)
  { phrase: "Abdullah bin Abi Bakar", category: "name" },
  { phrase: "Abdullah bin Uraiqith", category: "name" },
  { phrase: "Abu Ayyub al-Anshari", category: "name" },
  { phrase: "Amir bin Fuhairah", category: "name" },
  { phrase: "Abu Buraidah", category: "name" },
  { phrase: "kaum Anshar", category: "name" },
  { phrase: "Ummu Ma'bad", category: "name" },
  { phrase: "Rasulullah", category: "name" },
  { phrase: "Abu Bakar", category: "name" },
  { phrase: "Abu Jahl", category: "name" },
  { phrase: "Quraisy", category: "name" },
  { phrase: "Suraqah", category: "name" },
  { phrase: "Jibril", category: "name" },
  { phrase: "Asma'", category: "name" },
  { phrase: "Nabi", category: "name" },
  { phrase: "Amir", category: "name" },
  { phrase: "Ali", category: "name" },

  // Kejadian / Waktu penting (#5DADE2 / #E8DFCA)
  { phrase: "mengembalikan titipan warga", category: "event" },
  { phrase: "kambing kurus memancarkan susu", category: "event" },
  { phrase: "masuk Islam bersama 70 kaumnya", category: "event" },
  { phrase: "kudanya terperosok dua kali", category: "event" },
  { phrase: "membunuh Rasulullah serentak", category: "event" },
  { phrase: "sayembara seratus unta", category: "event" },
  { phrase: "salat Jumat pertama", category: "event" },
  { phrase: "menggantikan beliau di ranjang", category: "event" },
  { phrase: "keluar menabur debu", category: "event" },
  { phrase: "awal Rabiul Awal", category: "event" },
  { phrase: "bersembunyi tiga malam", category: "event" },
  { phrase: "menghapus jejak", category: "event" },
  { phrase: "membawa kabar", category: "event" },
  { phrase: "Malam Jumat", category: "event" },
  { phrase: "Malam Senin", category: "event" },
  { phrase: "Hari Jumat", category: "event" },
  { phrase: "hari Senin", category: "event" },
  { phrase: "Kamis pagi", category: "event" },
  { phrase: "empat hari", category: "event" },
  { phrase: "izin hijrah", category: "event" },
];

export interface TextToken {
  text: string;
  category?: HighlightCategory;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTED_RULES = [...HIGHLIGHT_RULES].sort(
  (a, b) => b.phrase.length - a.phrase.length
);

const COMBINED_PATTERN = new RegExp(
  `(${SORTED_RULES.map((r) => escapeRegex(r.phrase)).join("|")})`,
  "gi"
);

export const tokenizeHighlightedText = (input: string): TextToken[] => {
  const parts = input.split(COMBINED_PATTERN);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      const lower = part.toLowerCase();
      const matched = SORTED_RULES.find((r) => r.phrase.toLowerCase() === lower);
      return matched ? { text: part, category: matched.category } : { text: part };
    });
};

export const CategoryIcon: React.FC<{
  category: HighlightCategory;
  size?: number;
  color: string;
}> = ({ category, size = 20, color }) => {
  if (category === "place") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
      >
        <path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z" />
        <circle cx="12" cy="11" r="2.2" fill={color} stroke="none" />
      </svg>
    );
  }
  if (category === "event") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }
  // Nama penting: ikon bintang delapan/diamond geometris elegan (tanpa sosok manusia)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ flexShrink: 0 }}
    >
      <path d="M12 2.5l2.4 5.8 6.1.6-4.6 4.1 1.3 6-5.2-3.1-5.2 3.1 1.3-6-4.6-4.1 6.1-.6L12 2.5z" />
    </svg>
  );
};

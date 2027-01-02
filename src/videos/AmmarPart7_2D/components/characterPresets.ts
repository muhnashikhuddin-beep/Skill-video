/**
 * characterPresets.ts — Profil karakter universal untuk CharacterRig.tsx
 * sesuai standar RIG_SPEC.md (pria muda, pria sepuh, perempuan, & prajurit).
 */

export type CharacterGender = "male" | "female";
export type CharacterAgeGroup = "young" | "adult" | "elderly";
export type CharacterHeadwear =
  | "turban"
  | "turban_tail"
  | "khimar_long"
  | "khimar_layered"
  | "helmet"
  | "none";
export type CharacterBeardStyle =
  | "none"
  | "short_black"
  | "full_black"
  | "full_white"
  | "long_white";
export type CharacterOutfit =
  | "daily_robe"
  | "armor_chainmail"
  | "soldier_light"
  | "abaya_flowing"
  | "abaya_layered";
export type CharacterSleeveStyle = "standard" | "armored" | "wide_drape";
export type CharacterProp =
  | "none"
  | "staff"
  | "spear"
  | "sword"
  | "shield"
  | "bowl";

export type CharacterConfig = {
  id: string;
  gender: CharacterGender;
  ageGroup: CharacterAgeGroup;
  scale: number; // 1.0 pria dewasa, 0.91 perempuan dewasa, 0.72 anak
  shoulderScale: number; // 1.0 pria, 0.84 perempuan
  spinePitch: number; // 0–3° tegap, 24° untuk Ammar sepuh
  strideStrength: number; // 1.0 pria muda, 0.65 pria sepuh, 0.55 perempuan dewasa, 0.42 perempuan sepuh
  skinTone: string;
  headwear: CharacterHeadwear;
  headwearColor: string;
  headwearAccentColor?: string;
  faceVeil?: boolean; // opsional cadar/niqab halus untuk karakter perempuan
  beardStyle: CharacterBeardStyle;
  outfit: CharacterOutfit;
  robeColor: string;
  armorColor?: string;
  leatherColor?: string;
  shawlColor?: string; // jika diisi, otomatis render selendang 6 segmen berantai
  sleeveStyle: CharacterSleeveStyle;
  defaultProp?: CharacterProp;
};

export const CHARACTER_PRESETS = {
  /** Ammar bin Yasir (>90 Tahun) — Versi Medan Perang Shiffin */
  ammar_elderly: {
    id: "ammar_elderly",
    gender: "male",
    ageGroup: "elderly",
    scale: 1.0,
    shoulderScale: 1.0,
    spinePitch: 24,
    strideStrength: 0.65,
    skinTone: "#BD845C",
    headwear: "turban_tail",
    headwearColor: "#F2E6CF",
    headwearAccentColor: "#A33D2C",
    beardStyle: "long_white",
    outfit: "armor_chainmail",
    robeColor: "#E5D2B0", // Jubah krem/pasir hangat
    armorColor: "#3B4047", // Zirah gelap
    leatherColor: "#6B4228", // Pelindung dada & bahu kulit cokelat
    shawlColor: "#A33D2C", // Selendang merah bata
    sleeveStyle: "armored",
    defaultProp: "spear",
  },

  /** Pria muda sahabat / pembawa mangkuk susu */
  young_male: {
    id: "young_male",
    gender: "male",
    ageGroup: "young",
    scale: 0.96,
    shoulderScale: 0.98,
    spinePitch: 2,
    strideStrength: 1.0,
    skinTone: "#9C6544",
    headwear: "turban",
    headwearColor: "#314252",
    headwearAccentColor: "#C89B54",
    beardStyle: "short_black",
    outfit: "daily_robe",
    robeColor: "#B6734F",
    leatherColor: "#543322",
    shawlColor: "#5E311E",
    sleeveStyle: "standard",
    defaultProp: "bowl",
  },

  /** Tokoh perempuan (misal Sumayyah / muslimah sepuh) */
  female_elder: {
    id: "female_elder",
    gender: "female",
    ageGroup: "elderly",
    scale: 0.91,
    shoulderScale: 0.84,
    spinePitch: 7,
    strideStrength: 0.45,
    skinTone: "#B67C56",
    headwear: "khimar_long",
    headwearColor: "#3A4E48",
    headwearAccentColor: "#C9A86A",
    faceVeil: false,
    beardStyle: "none",
    outfit: "abaya_layered",
    robeColor: "#4D3B36",
    shawlColor: "#7E4B3A",
    sleeveStyle: "wide_drape",
    defaultProp: "none",
  },

  /** Prajurit Shiffin (helm & zirah ringan) */
  shiffin_soldier: {
    id: "shiffin_soldier",
    gender: "male",
    ageGroup: "adult",
    scale: 1.02,
    shoulderScale: 1.06,
    spinePitch: 2,
    strideStrength: 1.0,
    skinTone: "#8D593D",
    headwear: "helmet",
    headwearColor: "#5E656E",
    headwearAccentColor: "#7D2C2C",
    beardStyle: "full_black",
    outfit: "soldier_light",
    robeColor: "#4B3A3F",
    armorColor: "#393E46",
    leatherColor: "#5A3724",
    shawlColor: "#7D2C2C",
    sleeveStyle: "armored",
    defaultProp: "sword",
  },

  /** Pengiring Ammar di Medan Shiffin (pasukan Ali bin Abi Thalib) */
  shiffin_ally: {
    id: "shiffin_ally",
    gender: "male",
    ageGroup: "adult",
    scale: 1.05,
    shoulderScale: 1.04,
    spinePitch: 3,
    strideStrength: 1.0,
    skinTone: "#9C6443",
    headwear: "turban",
    headwearColor: "#CBB086",
    headwearAccentColor: "#3D5C48",
    beardStyle: "full_black",
    outfit: "soldier_light",
    robeColor: "#3D5C48",
    armorColor: "#394240",
    leatherColor: "#5C3D28",
    shawlColor: "#62432E",
    sleeveStyle: "armored",
    defaultProp: "spear",
  },

  /** Komandan pasukan lawan di Shiffin (tunik arang & sorban marun gelap) */
  shiffin_commander: {
    id: "shiffin_commander",
    gender: "male",
    ageGroup: "adult",
    scale: 1.04,
    shoulderScale: 1.08,
    spinePitch: 2,
    strideStrength: 1.0,
    skinTone: "#7D4C34",
    headwear: "turban_tail",
    headwearColor: "#5C2028",
    headwearAccentColor: "#C99C53",
    beardStyle: "full_black",
    outfit: "armor_chainmail",
    robeColor: "#383436",
    armorColor: "#2E333B",
    leatherColor: "#4D2C1E",
    shawlColor: "#662229",
    sleeveStyle: "armored",
    defaultProp: "sword",
  },

  /** Syaikh Husain al-Jisr (Ulama Abad ke-19, pengarang Al-Hushun Al-Hamidiyah) */
  husain_al_jisr: {
    id: "husain_al_jisr",
    gender: "male",
    ageGroup: "elderly",
    scale: 1.0,
    shoulderScale: 0.98,
    spinePitch: 5,
    strideStrength: 0.72,
    skinTone: "#C69572",
    headwear: "turban_tail",
    headwearColor: "#F5EFE6",
    headwearAccentColor: "#B85D43",
    beardStyle: "long_white",
    outfit: "daily_robe",
    robeColor: "#2B3A4A", // Jubah ulama biru-arang berwibawa
    leatherColor: "#5C3D28",
    shawlColor: "#B85D43", // Selendang terakota hangat
    sleeveStyle: "wide_drape",
    defaultProp: "staff",
  },

  /** Nabi Ibrahim AS (ditampilkan bermartabat: jubah putih-krem bercahaya, tampak belakang/siluet) */
  ibrahim_prophet: {
    id: "ibrahim_prophet",
    gender: "male",
    ageGroup: "adult",
    scale: 1.04,
    shoulderScale: 1.02,
    spinePitch: 0,
    strideStrength: 0.85,
    skinTone: "#C48E68",
    headwear: "turban_tail",
    headwearColor: "#FFF6E5",
    headwearAccentColor: "#D4B475",
    beardStyle: "full_black",
    outfit: "daily_robe",
    robeColor: "#F5EAD4",
    shawlColor: "#D4B475",
    sleeveStyle: "wide_drape",
    defaultProp: "none",
  },

  /** Pemikir / Ilmuwan Materialis Abad ke-19 */
  scholar_19c: {
    id: "scholar_19c",
    gender: "male",
    ageGroup: "adult",
    scale: 1.0,
    shoulderScale: 1.0,
    spinePitch: 2,
    strideStrength: 0.95,
    skinTone: "#CFA282",
    headwear: "none",
    headwearColor: "#2D3138",
    beardStyle: "short_black",
    outfit: "daily_robe",
    robeColor: "#3A3F47",
    shawlColor: "#4A5D6E",
    sleeveStyle: "standard",
    defaultProp: "none",
  },
} satisfies Record<string, CharacterConfig>;

export type CharacterPresetId = keyof typeof CHARACTER_PRESETS;

// Oyunlaştırma kuralları: hangi eylem kaç puan, seviye eşikleri, varsayılan rozetler.
// Bu dosya hem sunucu kodunda hem seed betiğinde kullanılır. README'deki tablo buradaki sayılarla aynıdır.

import type { BadgeRule, GuildClass, QuestType } from "@/generated/prisma/enums";

/* ---------------- Puan (XP) ---------------- */

/** Kart puanı başına verilen XP. 3 puanlık kart = 60 XP. */
export const XP_PER_POINT = 20;
/** Başkasının kartını incelemek (onay ya da değişiklik isteği) */
export const XP_REVIEW = 10;
/** Her 5 dakika odak için 1 XP (25 dakikalık Pomodoro = 5 XP) */
export const FOCUS_MINUTES_PER_XP = 5;
/** Tek seferde kaydedilebilecek en uzun odak süresi */
export const FOCUS_MAX_MINUTES = 60;

/** Seri ödülleri: seri bu güne ulaştığı gün bir kez verilir */
export const STREAK_BONUSES: { days: number; xp: number }[] = [
  { days: 3, xp: 20 },
  { days: 7, xp: 50 },
  { days: 14, xp: 100 },
  { days: 30, xp: 250 },
];

export const ALLOWED_POINTS = [1, 2, 3, 5, 8] as const;

export interface QuestRewardInput {
  points: number;
  /** Kartı onaylayanlardan biri Gözcü mü? */
  approvedByScout: boolean;
  /** Bu kart için kaydedilen toplam odak dakikası */
  focusMinutes: number;
}

export interface QuestReward {
  xp: number;
  notes: string[];
}

/** Kart bitince sahibine verilecek XP. Yalnızca sunucuda çağrılır. */
export function questReward(input: QuestRewardInput): QuestReward {
  const notes: string[] = [`${input.points} puan x ${XP_PER_POINT} XP`];
  let mult = 1;
  if (input.approvedByScout) {
    mult += 0.15;
    notes.push("Gözcü onayı +%15");
  }
  // Her 25 dakika odak +%5, en fazla +%20
  const focusBonus = Math.min(Math.floor(input.focusMinutes / 25), 4) * 0.05;
  if (focusBonus > 0) {
    mult += focusBonus;
    notes.push(`Odak bonusu +%${Math.round(focusBonus * 100)}`);
  }
  return { xp: Math.round(input.points * XP_PER_POINT * mult), notes };
}

export function focusXp(minutes: number): number {
  return Math.floor(minutes / FOCUS_MINUTES_PER_XP);
}

/* ---------------- Seviye ---------------- */

export const LEVELS = [
  { level: 1, name: "Çırak", minXp: 0 },
  { level: 2, name: "Kalfa", minXp: 100 },
  { level: 3, name: "Usta", minXp: 250 },
  { level: 4, name: "Şövalye", minXp: 500 },
  { level: 5, name: "Komutan", minXp: 900 },
  { level: 6, name: "Lonca Lordu", minXp: 1500 },
] as const;

export interface LevelInfo {
  level: number;
  name: string;
  minXp: number;
  /** Sonraki seviyenin eşiği, son seviyedeyse null */
  nextXp: number | null;
  /** Sonraki seviyeye kalan XP */
  remaining: number;
  /** 0 ile 1 arası ilerleme */
  progress: number;
}

export function levelFor(xp: number): LevelInfo {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].minXp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] ?? null;
  if (!next) {
    return { ...cur, nextXp: null, remaining: 0, progress: 1 };
  }
  return {
    ...cur,
    nextXp: next.minXp,
    remaining: next.minXp - xp,
    progress: (xp - cur.minXp) / (next.minXp - cur.minXp),
  };
}

/* ---------------- Kale (lonca) ---------------- */

/** Biten kartın loncanın kalesine eklediği kaynak */
export function castleResources(type: QuestType, points: number) {
  if (type === "CODE") return { stone: points * 3, wood: points * 2, mortar: 0 };
  if (type === "DESIGN") return { stone: points, wood: points, mortar: points * 3 };
  return { stone: points, wood: points * 2, mortar: points };
}

export const CASTLE_LEVELS = [
  { level: 1, name: "Çadır Kampı", need: 0 },
  { level: 2, name: "Ahşap Karakol", need: 60 },
  { level: 3, name: "Taş Hisar", need: 160 },
  { level: 4, name: "Büyülü Kale", need: 320 },
] as const;

/* ---------------- Rozetler ---------------- */

export const BADGE_RULE_LABEL: Record<BadgeRule, string> = {
  QUESTS_DONE: "Bitirilen kart sayısı",
  REVIEWS_GIVEN: "Verilen inceleme sayısı",
  FOCUS_MINUTES: "Toplam odak dakikası",
  STREAK_DAYS: "Üst üste aktif gün",
  TOTAL_XP: "Toplam XP",
  CHALLENGES_DONE: "Tamamlanan görev sayısı",
};

/** Seed betiğinin eklediği rozetler. Yönetici panelinden yenileri eklenebilir. */
export const DEFAULT_BADGES: {
  slug: string;
  name: string;
  description: string;
  icon: string;
  rule: BadgeRule;
  threshold: number;
}[] = [
  { slug: "ilk-zafer", name: "İlk Zafer", description: "İlk kartını bitir.", icon: "⚔️", rule: "QUESTS_DONE", threshold: 1 },
  { slug: "usta-zanaatkar", name: "Usta Zanaatkâr", description: "10 kart bitir.", icon: "🛠️", rule: "QUESTS_DONE", threshold: 10 },
  { slug: "konsey-uyesi", name: "Konsey Üyesi", description: "Takım arkadaşlarının 5 kartını incele.", icon: "📜", rule: "REVIEWS_GIVEN", threshold: 5 },
  { slug: "odak-ustasi", name: "Odak Ustası", description: "Toplam 300 dakika odak oturumu yap.", icon: "⏳", rule: "FOCUS_MINUTES", threshold: 300 },
  { slug: "ates-hatti", name: "Ateş Hattı", description: "7 gün üst üste puan kazan.", icon: "🔥", rule: "STREAK_DAYS", threshold: 7 },
  { slug: "sovalye", name: "Şövalye", description: "500 XP'ye ulaş.", icon: "🛡️", rule: "TOTAL_XP", threshold: 500 },
  { slug: "gorev-avcisi", name: "Görev Avcısı", description: "3 görevi tamamla.", icon: "🎯", rule: "CHALLENGES_DONE", threshold: 3 },
];

/* ---------------- Etiketler ---------------- */

export const CLASS_LABEL: Record<GuildClass, string> = {
  ARCHITECT: "Mimar",
  BLACKSMITH: "Demirci",
  RANGER: "Muhafız",
  SCOUT: "Gözcü",
};

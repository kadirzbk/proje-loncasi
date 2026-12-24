// Oyunlaştırma kuralları: hangi eylem kaç puan, seviye eşikleri, varsayılan rozetler.
// Bu dosya hem sunucu kodunda hem seed betiğinde kullanılır. README'deki tablo buradaki sayılarla aynıdır.

import type { BadgeRule, GuildClass } from "@/generated/prisma/enums";

/* ---------------- Puan (XP) ---------------- */

/** Kart puanı başına verilen XP. 3 puanlık kart = 60 XP. */
export const XP_PER_POINT = 20;
/** Başkasının kartını incelemek (onay ya da değişiklik isteği) */
export const XP_REVIEW = 10;
/** Her 5 dakika odak için 1 XP (25 dakikalık Pomodoro = 5 XP) */
export const FOCUS_MINUTES_PER_XP = 5;
/** Tek seferde kaydedilebilecek en uzun odak süresi */
export const FOCUS_MAX_MINUTES = 60;
/** 24 saatte kaydedilebilecek en fazla odak süresi (puan kasmayı önlemek için) */
export const FOCUS_DAILY_LIMIT = 240;

/** Seri ödülleri: seri bu güne ulaştığı gün bir kez verilir */
export const STREAK_BONUSES: { days: number; xp: number }[] = [
  { days: 3, xp: 20 },
  { days: 7, xp: 50 },
  { days: 14, xp: 100 },
  { days: 30, xp: 250 },
];

/** Kartın zorluğu: 1 çok kolay, 8 çok zor */
export const ALLOWED_POINTS = [1, 2, 3, 5, 8];

/** Kart bitince sahibine verilecek XP. Yalnızca sunucuda çağrılır. */
export function questReward(points: number, approvedByScout: boolean, focusMinutes: number): number {
  const scoutBonus = approvedByScout ? 15 : 0; // Gözcü onaylarsa +%15
  const focusBonus = Math.min(Math.floor(focusMinutes / 25) * 5, 20); // her 25 dakika odak +%5, en fazla +%20
  return Math.round((points * XP_PER_POINT * (100 + scoutBonus + focusBonus)) / 100);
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
];

/** Toplam XP'ye göre seviye, sonraki seviyeye kalan XP ve ilerleme yüzdesi */
export function levelFor(xp: number) {
  const reached = LEVELS.filter((l) => xp >= l.minXp);
  const current = reached[reached.length - 1];
  const next = LEVELS[reached.length];
  if (!next) return { ...current, remaining: 0, percent: 100 }; // son seviye
  return {
    ...current,
    remaining: next.minXp - xp,
    percent: Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100),
  };
}

/* ---------------- Kale (lonca) ---------------- */

/** Biten kart, puanı başına loncanın kalesine 5 taş ekler */
export const STONE_PER_POINT = 5;

export const CASTLE_LEVELS = [
  { level: 1, name: "Çadır Kampı", minStone: 0 },
  { level: 2, name: "Ahşap Karakol", minStone: 60 },
  { level: 3, name: "Taş Hisar", minStone: 160 },
  { level: 4, name: "Büyülü Kale", minStone: 320 },
];

export function castleFor(stone: number) {
  const reached = CASTLE_LEVELS.filter((c) => stone >= c.minStone);
  const next = CASTLE_LEVELS[reached.length] ?? null;
  return { ...reached[reached.length - 1], nextStone: next ? next.minStone : null };
}

/* ---------------- Rozetler ---------------- */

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

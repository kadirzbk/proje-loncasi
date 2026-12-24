// Puan motoru: XP verme, seri, rozet ve görev kontrolü.
// Yalnızca sunucuda çalışır. İstemci "şu eylemi yaptım" der, kaç puan kazanıldığına burası karar verir.
import "server-only";
import type { ActionType, BadgeRule } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { levelFor, STREAK_BONUSES } from "@/lib/rules";

type Tx = Prisma.TransactionClient;

/** Bir eylemden sonra kullanıcıya gösterilecek kazanç özeti */
export interface Gain {
  xp: number;
  /** Puanın nereden geldiği, satır satır */
  notes: string[];
  newBadges: { name: string; icon: string }[];
  levelUp: { level: number; name: string } | null;
}

const DAY_MS = 86_400_000;

/** Türkiye saatine göre bugünün tarihi (seri, gün değişimini buna göre sayar) */
function todayInTurkey(): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  return new Date(`${ymd}T00:00:00Z`);
}

/** Bugün puan kazanınca seri kaç gün olur? */
function nextStreak(current: number, lastActiveOn: Date | null, today: Date): number {
  if (!lastActiveOn) return 1; // ilk gün
  const days = (today.getTime() - lastActiveOn.getTime()) / DAY_MS;
  if (days === 0) return current; // bugün zaten sayıldı
  if (days === 1) return current + 1; // dün de aktifti
  return 1; // arada boş gün var, seri sıfırlandı
}

/**
 * Kullanıcıya XP verir; ardından seri, görev, seviye ve rozetleri günceller.
 * Transaction içinden çağrılır: ya hepsi yazılır ya hiçbiri.
 */
export async function awardXp(
  tx: Tx,
  input: { userId: string; action: ActionType; amount: number; note: string; questId?: string },
): Promise<Gain> {
  const { userId } = input;
  const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });

  // 1) Eylemin kendi puanı
  const rewards: { action: ActionType; amount: number; note: string; questId?: string; challengeId?: string }[] = [
    { action: input.action, amount: input.amount, note: input.note, questId: input.questId },
  ];

  // 2) Günlük seri: belirli günlere ulaşınca bonus
  const today = todayInTurkey();
  const streak = nextStreak(user.currentStreak, user.lastActiveOn, today);
  const bonus = STREAK_BONUSES.find((b) => b.days === streak);
  if (bonus && streak !== user.currentStreak) {
    rewards.push({ action: "STREAK_BONUS", amount: bonus.xp, note: `${streak} günlük seri` });
  }

  // 3) Puan geçmişine yaz, sonra bu eylemle tamamlanan görevlerin ödülünü ekle
  await tx.xpLog.createMany({ data: rewards.map((r) => ({ ...r, userId })) });
  for (const c of await completeChallenges(tx, userId)) {
    const reward = { action: "CHALLENGE_DONE" as const, amount: c.xpReward, note: `Görev tamamlandı: ${c.title}`, challengeId: c.id };
    await tx.xpLog.create({ data: { ...reward, userId } });
    rewards.push(reward);
  }

  // 4) Kullanıcının toplamları
  const gained = rewards.reduce((sum, r) => sum + r.amount, 0);
  const updated = await tx.user.update({
    where: { id: userId },
    data: {
      xp: { increment: gained },
      currentStreak: streak,
      longestStreak: Math.max(user.longestStreak, streak),
      lastActiveOn: today,
    },
  });

  // 5) Seviye ve rozet kontrolü
  const before = levelFor(updated.xp - gained);
  const after = levelFor(updated.xp);
  return {
    xp: gained,
    notes: rewards.map((r) => `+${r.amount} XP · ${r.note}`),
    levelUp: after.level > before.level ? { level: after.level, name: after.name } : null,
    newBadges: await checkBadges(tx, userId),
  };
}

/** Süresi devam eden görevlerden hedefi tutanları tamamlandı olarak işaretler */
async function completeChallenges(tx: Tx, userId: string) {
  const now = new Date();
  const active = await tx.challenge.findMany({
    where: { startsAt: { lte: now }, endsAt: { gte: now }, completions: { none: { userId } } },
  });
  const completed = [];
  for (const c of active) {
    const count = await tx.xpLog.count({
      where: { userId, action: c.action, createdAt: { gte: c.startsAt, lte: c.endsAt } },
    });
    if (count < c.target) continue;
    await tx.challengeCompletion.create({ data: { userId, challengeId: c.id } });
    completed.push(c);
  }
  return completed;
}

/** Kullanıcının henüz kazanmadığı rozetlerin koşullarını kontrol eder, sağlananları verir */
async function checkBadges(tx: Tx, userId: string) {
  const missing = await tx.badge.findMany({ where: { owners: { none: { userId } } } });
  const progress = await badgeProgress(tx, userId);
  const earned = missing.filter((b) => progress[b.rule] >= b.threshold);
  await tx.userBadge.createMany({ data: earned.map((b) => ({ userId, badgeId: b.id })) });
  return earned.map((b) => ({ name: b.name, icon: b.icon }));
}

/** Her rozet kuralı için kullanıcının şu anki değeri (profildeki ilerleme de bunu kullanır) */
export async function badgeProgress(db: Tx, userId: string): Promise<Record<BadgeRule, number>> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const focus = await db.focusSession.aggregate({ where: { userId }, _sum: { minutes: true } });
  return {
    QUESTS_DONE: await db.quest.count({ where: { assigneeId: userId, status: "DONE" } }),
    REVIEWS_GIVEN: await db.review.count({ where: { reviewerId: userId } }),
    FOCUS_MINUTES: focus._sum.minutes ?? 0,
    CHALLENGES_DONE: await db.challengeCompletion.count({ where: { userId } }),
    TOTAL_XP: user.xp,
    STREAK_DAYS: user.longestStreak,
  };
}

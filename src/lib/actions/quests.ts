"use server";
// Lonca ve kart eylemleri (Server Action).
// Her eylem: oturumu kontrol eder, girdiyi zod ile doğrular, yetkiyi kontrol eder,
// puanı sunucuda hesaplar ve hepsini tek bir transaction içinde yazar.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { awardXp, type Gain } from "@/lib/game";
import { FOCUS_DAILY_LIMIT, focusXp, questReward, STONE_PER_POINT, XP_REVIEW } from "@/lib/rules";
import { focusSchema, idSchema, questCreateSchema, questSubmitSchema, reviewSchema } from "@/lib/validation";

export type ActionResult = { ok: boolean; message?: string; gain?: Gain };

const fail = (message: string): ActionResult => ({ ok: false, message });

async function isMember(userId: string, guildId: string) {
  const row = await prisma.membership.findUnique({ where: { userId_guildId: { userId, guildId } } });
  return row !== null;
}

/** Eylemden sonra ekrandaki sayfalar yeni veriyle çizilsin */
function refresh() {
  revalidatePath("/", "layout");
}

export async function joinGuildAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = idSchema.safeParse({ id: formData.get("guildId") });
  if (!parsed.success) return fail("Lonca bulunamadı.");
  const guild = await prisma.guild.findUnique({ where: { id: parsed.data.id } });
  if (!guild) return fail("Lonca bulunamadı.");
  await prisma.membership.upsert({
    where: { userId_guildId: { userId: user.id, guildId: guild.id } },
    update: {},
    create: { userId: user.id, guildId: guild.id },
  });
  refresh();
  return { ok: true, message: `${guild.name} loncasına katıldın.` };
}

export async function createQuestAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = questCreateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { guildId, ...data } = parsed.data;
  if (!(await isMember(user.id, guildId))) return fail("Bu loncanın üyesi değilsin.");
  await prisma.quest.create({ data: { ...data, guildId, creatorId: user.id } });
  refresh();
  return { ok: true, message: "Kart ilan panosuna eklendi." };
}

export async function takeQuestAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = idSchema.safeParse({ id: formData.get("questId") });
  if (!parsed.success) return fail("Kart bulunamadı.");
  const quest = await prisma.quest.findUnique({ where: { id: parsed.data.id } });
  if (!quest) return fail("Kart bulunamadı.");
  if (!(await isMember(user.id, quest.guildId))) return fail("Bu loncanın üyesi değilsin.");
  // Aynı anda iki kişi basarsa yalnızca biri kazansın: koşullu güncelleme
  const updated = await prisma.quest.updateMany({
    where: { id: quest.id, status: "BACKLOG", assigneeId: null },
    data: { assigneeId: user.id, status: "IN_PROGRESS" },
  });
  if (updated.count === 0) return fail("Bu kartı başkası üstlenmiş.");
  refresh();
  return { ok: true, message: "Kartı üstlendin. Bitirince teslimat bağlantısını ekle." };
}

export async function submitQuestAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = questSubmitSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const quest = await prisma.quest.findUnique({ where: { id: parsed.data.questId } });
  if (!quest) return fail("Kart bulunamadı.");
  if (quest.assigneeId !== user.id) return fail("Yalnızca kartın sahibi teslim edebilir.");
  if (quest.status !== "IN_PROGRESS") return fail("Bu kart teslim edilecek durumda değil.");
  await prisma.quest.update({
    where: { id: quest.id },
    data: { deliveryUrl: parsed.data.deliveryUrl, status: "IN_REVIEW" },
  });
  refresh();
  return { ok: true, message: "Kart incelemeye gönderildi. Bir takım arkadaşının onayı gerekiyor." };
}

export async function reviewQuestAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { questId, decision, comment } = parsed.data;

  const quest = await prisma.quest.findUnique({ where: { id: questId } });
  if (!quest || !quest.assigneeId) return fail("Kart bulunamadı.");
  if (!(await isMember(user.id, quest.guildId))) return fail("Bu loncanın üyesi değilsin.");
  // Puan kasmayı önleyen kural: kendi kartını onaylayamazsın
  if (quest.assigneeId === user.id) return fail("Kendi kartını inceleyemezsin.");
  const assigneeId = quest.assigneeId;
  const approved = decision === "APPROVED";

  const result = await prisma.$transaction(async (tx) => {
    // Kart hâlâ incelemedeyse durumunu değiştir. İki kişi aynı anda onaylarsa ödül bir kez verilir.
    const moved = await tx.quest.updateMany({
      where: { id: questId, status: "IN_REVIEW" },
      data: approved ? { status: "DONE", completedAt: new Date() } : { status: "IN_PROGRESS" },
    });
    if (moved.count === 0) return null;

    // İncelemeyi kaydet. İnceleyen, aynı kart için yalnızca ilk incelemesinde puan alır.
    const key = { questId_reviewerId: { questId, reviewerId: user.id } };
    const reviewedBefore = await tx.review.findUnique({ where: key });
    await tx.review.upsert({
      where: key,
      update: { status: decision, comment },
      create: { questId, reviewerId: user.id, status: decision, comment },
    });
    const gain = reviewedBefore
      ? undefined
      : await awardXp(tx, { userId: user.id, action: "REVIEW_GIVEN", amount: XP_REVIEW, note: `"${quest.title}" incelendi`, questId });
    if (!approved) return { gain, message: "Değişiklik istendi, kart sahibine geri döndü." };

    // Onaylandı: sahibi ödülünü alır, lonca kalesi taş kazanır
    const focus = await tx.focusSession.aggregate({ where: { questId }, _sum: { minutes: true } });
    const rewardXp = questReward(quest.points, user.guildClass === "SCOUT", focus._sum.minutes ?? 0);
    await tx.quest.update({ where: { id: questId }, data: { rewardXp } });
    await awardXp(tx, { userId: assigneeId, action: "QUEST_DONE", amount: rewardXp, note: `"${quest.title}" bitti`, questId });
    await tx.guild.update({
      where: { id: quest.guildId },
      data: { stone: { increment: quest.points * STONE_PER_POINT } },
    });
    return { gain, message: `Kart onaylandı, sahibi ${rewardXp} XP kazandı.` };
  });

  if (!result) return fail("Bu kart incelemede değil.");
  refresh();
  return { ok: true, ...result };
}

export async function logFocusAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = focusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { minutes, questId } = parsed.data;

  if (questId) {
    const quest = await prisma.quest.findUnique({ where: { id: questId } });
    if (!quest || quest.assigneeId !== user.id || quest.status === "DONE") return fail("Odak yalnızca üstlendiğin açık bir kart için kaydedilebilir.");
  }
  const since = new Date(Date.now() - 86_400_000);
  const today = await prisma.focusSession.aggregate({ where: { userId: user.id, createdAt: { gte: since } }, _sum: { minutes: true } });
  if ((today._sum.minutes ?? 0) + minutes > FOCUS_DAILY_LIMIT) return fail(`Son 24 saatte en fazla ${FOCUS_DAILY_LIMIT} dakika odak kaydedilebilir.`);

  const gain = await prisma.$transaction(async (tx) => {
    await tx.focusSession.create({ data: { userId: user.id, questId, minutes } });
    return awardXp(tx, { userId: user.id, action: "FOCUS_SESSION", amount: focusXp(minutes), note: `${minutes} dakika odak`, questId });
  });
  refresh();
  return { ok: true, message: "Odak oturumu kaydedildi.", gain };
}

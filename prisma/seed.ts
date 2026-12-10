// Örnek veri: npx prisma db seed
// Veritabanını temizler, demo hesaplarını, bir loncayı, kartları, rozetleri ve görevleri ekler.
// Puanlar src/lib/rules.ts içindeki kurallarla hesaplanır, elle yazılmaz.

import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { ActionType, GuildClass, QuestStatus, QuestType } from "../src/generated/prisma/enums";
import { DEFAULT_BADGES, castleResources, focusXp, questReward, XP_REVIEW } from "../src/lib/rules";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

async function main() {
  // Sıra önemli: önce bağlı tablolar silinir
  await prisma.xpLog.deleteMany();
  await prisma.userBadge.deleteMany();
  await prisma.challengeCompletion.deleteMany();
  await prisma.focusSession.deleteMany();
  await prisma.review.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.guild.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("lonca1234", 10);

  /* ---------- Kullanıcılar ---------- */
  const people: { name: string; handle: string; guildClass: GuildClass; admin?: boolean }[] = [
    { name: "Lonca Yöneticisi", handle: "yonetici", guildClass: "SCOUT", admin: true },
    { name: "Ada Demir", handle: "ada", guildClass: "ARCHITECT" },
    { name: "Baran Kaya", handle: "baran", guildClass: "BLACKSMITH" },
    { name: "Cem Yıldız", handle: "cem", guildClass: "RANGER" },
    { name: "Deniz Aksoy", handle: "deniz", guildClass: "SCOUT" },
    { name: "Ece Şahin", handle: "ece", guildClass: "RANGER" },
  ];
  const users: Record<string, { id: string; guildClass: GuildClass }> = {};
  for (const p of people) {
    const u = await prisma.user.create({
      data: {
        name: p.name,
        handle: p.handle,
        email: `${p.handle}@lonca.dev`,
        passwordHash,
        role: p.admin ? "ADMIN" : "PLAYER",
        guildClass: p.guildClass,
      },
    });
    users[p.handle] = { id: u.id, guildClass: u.guildClass };
  }

  /* ---------- Rozetler ---------- */
  for (const b of DEFAULT_BADGES) await prisma.badge.create({ data: b });

  /* ---------- Loncalar ---------- */
  const kuzey = await prisma.guild.create({
    data: {
      slug: "kuzey-kalesi",
      name: "Kuzey Kalesi",
      tagline: "Bitirilmemiş iş, kapıdaki düşmandır.",
      ownerId: users.ada.id,
      members: {
        create: [
          { userId: users.ada.id, rank: "OWNER" },
          { userId: users.baran.id },
          { userId: users.cem.id },
          { userId: users.deniz.id },
        ],
      },
    },
  });
  const guney = await prisma.guild.create({
    data: {
      slug: "guney-atolyesi",
      name: "Güney Atölyesi",
      tagline: "Küçük adım, sağlam duvar.",
      ownerId: users.ece.id,
      members: {
        create: [
          { userId: users.ece.id, rank: "OWNER" },
          { userId: users.cem.id },
        ],
      },
    },
  });

  /* ---------- Kartlar ---------- */
  type SeedQuest = {
    guildId: string;
    title: string;
    type: QuestType;
    points: number;
    status: QuestStatus;
    assignee?: string;
    reviewer?: string;
    focus?: number;
    doneDaysAgo?: number;
  };
  const quests: SeedQuest[] = [
    { guildId: kuzey.id, title: "Giriş ekranı tasarımı", type: "DESIGN", points: 3, status: "DONE", assignee: "ada", reviewer: "deniz", focus: 50, doneDaysAgo: 12 },
    { guildId: kuzey.id, title: "Kullanıcı tablosu ve kayıt", type: "CODE", points: 5, status: "DONE", assignee: "baran", reviewer: "ada", focus: 75, doneDaysAgo: 9 },
    { guildId: kuzey.id, title: "Pano sürükle bırak", type: "CODE", points: 5, status: "DONE", assignee: "cem", reviewer: "deniz", focus: 25, doneDaysAgo: 4 },
    { guildId: kuzey.id, title: "Kurulum rehberi", type: "DOCS", points: 2, status: "DONE", assignee: "deniz", reviewer: "baran", doneDaysAgo: 2 },
    { guildId: kuzey.id, title: "Rozet bildirimi", type: "CODE", points: 3, status: "DONE", assignee: "cem", reviewer: "ada", focus: 25, doneDaysAgo: 1 },
    { guildId: kuzey.id, title: "Liderlik tablosu sayfası", type: "CODE", points: 3, status: "IN_REVIEW", assignee: "baran" },
    { guildId: kuzey.id, title: "Profil sayfası taslağı", type: "DESIGN", points: 2, status: "IN_PROGRESS", assignee: "ada" },
    { guildId: kuzey.id, title: "Koyu tema renkleri", type: "DESIGN", points: 1, status: "BACKLOG" },
    { guildId: kuzey.id, title: "Mobil menü", type: "CODE", points: 2, status: "BACKLOG" },
    { guildId: guney.id, title: "Atölye logosu", type: "DESIGN", points: 2, status: "DONE", assignee: "ece", reviewer: "cem", focus: 25, doneDaysAgo: 3 },
    { guildId: guney.id, title: "Görev listesi API", type: "CODE", points: 3, status: "IN_PROGRESS", assignee: "cem" },
  ];

  const xp: Record<string, number> = {};
  const addXp = async (
    handle: string,
    action: ActionType,
    amount: number,
    note: string,
    createdAt: Date,
    questId?: string,
  ) => {
    xp[handle] = (xp[handle] ?? 0) + amount;
    await prisma.xpLog.create({
      data: { userId: users[handle].id, action, amount, note, createdAt, questId },
    });
  };

  for (const q of quests) {
    const when = q.doneDaysAgo !== undefined ? daysAgo(q.doneDaysAgo) : undefined;
    const reward =
      q.status === "DONE"
        ? questReward({
            points: q.points,
            approvedByScout: q.reviewer ? users[q.reviewer].guildClass === "SCOUT" : false,
            focusMinutes: q.focus ?? 0,
          })
        : null;

    const created = await prisma.quest.create({
      data: {
        guildId: q.guildId,
        title: q.title,
        type: q.type,
        points: q.points,
        status: q.status,
        assigneeId: q.assignee ? users[q.assignee].id : null,
        creatorId: users.ada.id,
        deliveryUrl: q.status === "DONE" || q.status === "IN_REVIEW" ? "https://github.com/ornek/pr/1" : null,
        rewardXp: reward?.xp ?? null,
        completedAt: when,
        createdAt: daysAgo((q.doneDaysAgo ?? 0) + 3),
      },
    });

    if (q.assignee && q.focus) {
      await prisma.focusSession.create({
        data: { userId: users[q.assignee].id, questId: created.id, minutes: q.focus, createdAt: when ?? daysAgo(1) },
      });
      await addXp(q.assignee, "FOCUS_SESSION", focusXp(q.focus), `${q.focus} dk odak`, when ?? daysAgo(1));
    }

    if (q.status === "DONE" && q.assignee && q.reviewer && reward && when) {
      await prisma.review.create({
        data: { questId: created.id, reviewerId: users[q.reviewer].id, status: "APPROVED", comment: "Temiz iş.", createdAt: when },
      });
      await addXp(q.reviewer, "REVIEW_GIVEN", XP_REVIEW, `"${q.title}" incelendi`, when, created.id);
      await addXp(q.assignee, "QUEST_DONE", reward.xp, reward.notes.join(", "), when, created.id);

      const r = castleResources(q.type, q.points);
      await prisma.guild.update({
        where: { id: q.guildId },
        data: { stone: { increment: r.stone }, wood: { increment: r.wood }, mortar: { increment: r.mortar } },
      });
    }
  }

  /* ---------- Görevler (meydan okumalar) ---------- */
  await prisma.challenge.createMany({
    data: [
      {
        title: "Haftanın Seferi",
        description: "Bu hafta 2 kart bitir.",
        action: "QUEST_DONE",
        target: 2,
        xpReward: 40,
        startsAt: daysAgo(2),
        endsAt: daysAgo(-5),
        createdById: users.yonetici.id,
      },
      {
        title: "Konsey Toplantısı",
        description: "3 gün içinde 3 kart incele.",
        action: "REVIEW_GIVEN",
        target: 3,
        xpReward: 30,
        startsAt: daysAgo(1),
        endsAt: daysAgo(-2),
        createdById: users.yonetici.id,
      },
    ],
  });

  /* ---------- Toplam XP ve rozetler ---------- */
  for (const [handle, total] of Object.entries(xp)) {
    await prisma.user.update({ where: { id: users[handle].id }, data: { xp: total, lastActiveOn: daysAgo(1) } });
  }
  const first = await prisma.badge.findUniqueOrThrow({ where: { slug: "ilk-zafer" } });
  const winners = new Set(quests.filter((q) => q.status === "DONE" && q.assignee).map((q) => q.assignee!));
  for (const h of winners) {
    await prisma.userBadge.create({ data: { userId: users[h].id, badgeId: first.id } });
  }

  console.log("Seed tamam. Demo hesaplar (şifre: lonca1234):");
  console.log("  yönetici: yonetici@lonca.dev");
  console.log("  oyuncu:   ada@lonca.dev, baran@lonca.dev, cem@lonca.dev, deniz@lonca.dev, ece@lonca.dev");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

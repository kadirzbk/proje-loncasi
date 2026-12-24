// Sayfaların kullandığı okuma sorguları (yalnızca sunucu)
import "server-only";
import { prisma } from "@/lib/db";
import { badgeProgress } from "@/lib/game";

export async function listGuilds(userId: string) {
  const guilds = await prisma.guild.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { members: true } }, members: { where: { userId }, select: { id: true } } },
  });
  return guilds.map((g) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    tagline: g.tagline,
    memberCount: g._count.members,
    isMember: g.members.length > 0,
    stone: g.stone,
  }));
}

export async function getGuildBoard(slug: string, userId: string) {
  const guild = await prisma.guild.findUnique({
    where: { slug },
    include: {
      members: { include: { user: { select: { id: true, name: true, handle: true, guildClass: true } } } },
      quests: {
        orderBy: { createdAt: "desc" },
        include: {
          assignee: { select: { id: true, name: true } },
          reviews: { include: { reviewer: { select: { id: true, name: true } } } },
          focus: { select: { minutes: true } },
        },
      },
    },
  });
  if (!guild) return null;
  return { guild, isMember: guild.members.some((m) => m.userId === userId) };
}

export async function getProfile(userId: string) {
  const [history, earned, allBadges, memberships, progress] = await Promise.all([
    prisma.xpLog.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 15 }),
    prisma.userBadge.findMany({ where: { userId }, include: { badge: true }, orderBy: { earnedAt: "desc" } }),
    prisma.badge.findMany({ orderBy: { threshold: "asc" } }),
    prisma.membership.findMany({ where: { userId }, include: { guild: { select: { slug: true, name: true } } } }),
    badgeProgress(prisma, userId),
  ]);
  const earnedIds = new Set(earned.map((e) => e.badgeId));
  const badges = allBadges.map((b) => ({
    ...b,
    earned: earnedIds.has(b.id),
    current: Math.min(progress[b.rule], b.threshold),
  }));
  return { history, badges, memberships };
}

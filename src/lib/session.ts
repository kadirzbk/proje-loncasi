// Sayfalarda ve Server Action'larda oturumu okumak için yardımcılar.
// Yetki kontrolü her zaman sunucuda yapılır.
import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/** Giriş yapan kullanıcı ya da null */
export async function getCurrentUser() {
  // Oturum her istekte okunur; sayfa önceden (build sırasında) oluşturulmamalı
  await connection();
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id } });
}

/** Giriş yapmamışsa giriş sayfasına gönderir */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  return user;
}

/** Yönetici değilse hesabım sayfasına gönderir */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/hesabim?yetki=yok");
  return user;
}

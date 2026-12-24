"use server";
// Giriş, kayıt ve çıkış için Server Action'lar.
// Formdan gelen her alan sunucuda zod ile doğrulanır.

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { fieldErrors, loginSchema, registerSchema, type FormState } from "@/lib/validation";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/hesabim" });
  } catch (e) {
    // Başarılı girişte signIn yönlendirme hatası fırlatır; onu yeniden fırlatmalıyız
    if (e instanceof AuthError) return { error: "E-posta ya da şifre yanlış.", values };
    throw e;
  }
  return {};
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(
    ["name", "handle", "email", "password", "passwordAgain", "guildClass"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const values = { name: raw.name, handle: raw.handle, email: raw.email, guildClass: raw.guildClass };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };
  const data = parsed.data;

  const taken = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { handle: data.handle }] },
    select: { email: true },
  });
  if (taken) {
    return {
      fieldErrors: taken.email === data.email ? { email: "Bu e-posta ile kayıtlı bir hesap var." } : { handle: "Bu kullanıcı adı alınmış." },
      values,
    };
  }

  await prisma.user.create({
    data: {
      name: data.name,
      handle: data.handle,
      email: data.email,
      passwordHash: await bcrypt.hash(data.password, 10),
      guildClass: data.guildClass,
      // Yeni kayıt her zaman oyuncu olur; yönetici rolü sadece seed ya da veritabanından verilir
      role: "PLAYER",
    },
  });

  // Kayıt olan kullanıcıyı doğrudan içeri al
  await signIn("credentials", { email: data.email, password: data.password, redirectTo: "/hesabim" });
  return {};
}

export async function logoutAction() {
  await signOut({ redirectTo: "/giris" });
}

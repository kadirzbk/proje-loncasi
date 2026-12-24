// Kimlik doğrulama (Auth.js / NextAuth)
// E-posta + şifre ile giriş. Şifreler veritabanında bcrypt ile hash'lenmiş tutulur.
// Giriş yapan kullanıcının id'si imzalı bir çerezde (JWT) saklanır.
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validation";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/giris" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      // null dönerse giriş reddedilir. Kullanıcı yoksa da şifre yanlışsa da aynı cevabı veriyoruz.
      async authorize(input) {
        const parsed = loginSchema.safeParse(input);
        if (!parsed.success) return null;
        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        if (!user) return null;
        const passwordOk = await bcrypt.compare(parsed.data.password, user.passwordHash);
        return passwordOk ? { id: user.id } : null;
      },
    }),
  ],
  callbacks: {
    // Çerezdeki kullanıcı id'sini (token.sub) oturum nesnesine koy
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});

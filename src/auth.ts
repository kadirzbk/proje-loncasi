// Kimlik doğrulama (Auth.js / NextAuth v5)
// E-posta + şifre ile giriş. Şifreler veritabanında bcrypt ile hash'lenmiş tutulur.
// Oturum JWT çerezinde saklanır; kullanıcının id, rol ve kullanıcı adı çereze eklenir.

import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validation";

class WrongCredentials extends CredentialsSignin {
  code = "wrong_credentials";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/giris" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new WrongCredentials();

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        // Kullanıcı yoksa da şifre yanlışsa da aynı hata: hangi e-postanın kayıtlı olduğu sızmasın
        if (!user) throw new WrongCredentials();
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) throw new WrongCredentials();

        return { id: user.id, name: user.name, email: user.email, role: user.role, handle: user.handle };
      },
    }),
  ],
  callbacks: {
    // Girişte kullanıcının rolünü çereze yaz
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.handle = user.handle;
      }
      return token;
    },
    // Sunucuda auth() çağrıldığında oturum nesnesine ekle
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.handle = token.handle;
      return session;
    },
  },
});

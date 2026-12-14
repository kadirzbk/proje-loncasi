// Auth.js tiplerine kendi alanlarımızı ekliyoruz (rol ve kullanıcı adı)
import type { DefaultSession } from "next-auth";
import type { Role } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    role: Role;
    handle: string;
  }
  interface Session {
    user: { id: string; role: Role; handle: string } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    handle: string;
  }
}

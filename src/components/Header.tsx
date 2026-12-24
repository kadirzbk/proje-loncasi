// Üst menü. Sunucu bileşeni: hangi bağlantıların görüneceğine oturuma bakarak karar verir.
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line py-4 sm:py-5">
      <Link href="/" className="logo leading-none">
        PROJE<span className="text-brass">/</span>LONCASI
      </Link>
      <nav aria-label="Ana menü" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-semibold">
        {user ? (
          <>
            <Link href="/loncalar" className="hover:text-brass">Loncalar</Link>
            <Link href="/hesabim" className="hover:text-brass">Hesabım</Link>
            {user.role === "ADMIN" && <Link href="/yonetici" className="hover:text-brass">Yönetici</Link>}
          </>
        ) : (
          <>
            <Link href="/giris" className="hover:text-brass">Giriş yap</Link>
            <Link href="/kayit" className="hover:text-brass">Kayıt ol</Link>
          </>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}

import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

// Giriş, kayıt, hesap ve yönetici sayfalarının ortak çerçevesi
export default function HesapLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between gap-4 border-b border-line py-4 sm:py-5">
        <Link href="/" className="font-[family-name:var(--font-chakra)] text-lg font-bold tracking-tight sm:text-xl">
          PROJE<span className="text-brass">/</span>LONCASI
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex-1 py-6 sm:py-10">{children}</main>
      <footer className="border-t border-line py-4">
        <p className="eyebrow">DOT407 Oyunlaştırma · DOT403 Web Programlama</p>
      </footer>
    </div>
  );
}

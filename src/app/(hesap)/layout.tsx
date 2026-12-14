import Link from "next/link";

// Giriş, kayıt, hesap ve yönetici sayfalarının ortak çerçevesi
export default function HesapLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5">
      <header className="flex items-center justify-between border-b border-line py-5">
        <Link href="/" className="font-[family-name:var(--font-chakra)] text-xl font-bold tracking-tight">
          PROJE<span className="text-brass">/</span>LONCASI
        </Link>
      </header>
      <main className="flex-1 py-10">{children}</main>
      <footer className="border-t border-line py-4">
        <p className="eyebrow">DOT407 Oyunlaştırma · DOT403 Web Programlama</p>
      </footer>
    </div>
  );
}

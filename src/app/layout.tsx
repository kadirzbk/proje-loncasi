import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { NoticeProvider } from "@/components/Notices";
import "./globals.css";

const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Proje Loncası",
  description:
    "Kod ve tasarım görevlerini bir kale savunması oyununa çeviren takım platformu.",
};

// Kullanıcı açık temayı seçtiyse sayfa çizilmeden önce uygula (yoksa bir an koyu görünür)
const THEME_SCRIPT = `if (localStorage.getItem("tema") === "acik") document.documentElement.classList.remove("dark");`;

// Tüm sayfaları saran ortak çerçeve: menü, içerik, altbilgi
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`${chakra.variable} ${plex.variable} ${plexMono.variable} dark h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6">
          <Header />
          <main className="flex-1 py-6 sm:py-10">
            <NoticeProvider>{children}</NoticeProvider>
          </main>
          <footer className="border-t border-line py-4">
            <p className="eyebrow">DOT407 Oyunlaştırma · DOT403 Web Programlama</p>
          </footer>
        </div>
      </body>
    </html>
  );
}

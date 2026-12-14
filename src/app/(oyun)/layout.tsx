import { Suspense } from "react";
import { GameProvider } from "@/lib/store";
import { Shell } from "@/components/Shell";

// Eski oyun ekranları (pano, kale, odak...). 13. haftada sunucu verisine taşınacak.
export default function OyunLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<p className="eyebrow py-24 text-center">Lonca açılıyor…</p>}>
      <GameProvider>
        <Shell>{children}</Shell>
      </GameProvider>
    </Suspense>
  );
}

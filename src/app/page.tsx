// Ana sayfa: projeyi ve puan kurallarını tanıtır. Sayılar rules.ts dosyasından gelir.
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { FOCUS_MINUTES_PER_XP, LEVELS, STREAK_BONUSES, XP_PER_POINT, XP_REVIEW } from "@/lib/rules";

const STEPS = [
  { title: "Kart üstlen", text: "Loncanın panosundan bir görev seç ve üzerine al." },
  { title: "Teslim et", text: "Bitirince teslimat bağlantısını ekleyip incelemeye gönder." },
  { title: "Onay al, güçlen", text: "Takım arkadaşın onaylayınca XP kazanırsın, lonca kalesi büyür." },
];

const RULES = [
  { action: "Kart bitirmek", xp: `puan × ${XP_PER_POINT} XP` },
  { action: "Kart incelemek", xp: `${XP_REVIEW} XP` },
  { action: `${FOCUS_MINUTES_PER_XP} dakika odak`, xp: "1 XP" },
  ...STREAK_BONUSES.map((b) => ({ action: `${b.days} günlük seri`, xp: `${b.xp} XP` })),
];

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <h1 className="display text-4xl sm:text-6xl">
          Görevini bitir, <span className="text-brass">kaleni büyüt.</span>
        </h1>
        <p className="max-w-xl text-[17px] text-paper-dim">
          Proje Loncası, takım görevlerini oyuna çevirir. Her onaylanan iş sana puan, loncana taş kazandırır.
        </p>
        <Link href={user ? "/loncalar" : "/kayit"} className="btn btn-solid">
          {user ? "Loncalara git" : "Hemen katıl"}
        </Link>
      </section>

      <section aria-label="Nasıl çalışır" className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <article key={step.title} className="border border-line bg-ink-2 p-5">
            <p className="num text-brass">{i + 1}</p>
            <h2 className="mt-2 text-lg font-semibold">{step.title}</h2>
            <p className="mt-1 text-paper-dim">{step.text}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="display text-2xl">Nasıl puan kazanılır?</h2>
          <ul className="mt-3 divide-y divide-line border border-line bg-ink-2">
            {RULES.map((rule) => (
              <li key={rule.action} className="flex justify-between gap-4 px-4 py-2">
                <span>{rule.action}</span>
                <span className="num text-brass">{rule.xp}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="display text-2xl">Seviyeler</h2>
          <ul className="mt-3 divide-y divide-line border border-line bg-ink-2">
            {LEVELS.map((l) => (
              <li key={l.level} className="flex justify-between gap-4 px-4 py-2">
                <span>{l.level}. {l.name}</span>
                <span className="num text-brass">{l.minXp} XP</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

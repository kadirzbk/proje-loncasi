import Link from "next/link";
import { requireUser } from "@/lib/session";
import { levelFor, CLASS_LABEL } from "@/lib/rules";
import { getProfile } from "@/lib/queries";
import { logoutAction } from "@/lib/actions/auth";

export const metadata = { title: "Hesabım · Proje Loncası" };

// Oyuncu profili: puan, seviye, rozetler ve puan geçmişi
export default async function HesabimPage({ searchParams }: { searchParams: Promise<{ yetki?: string }> }) {
  const user = await requireUser();
  const { yetki } = await searchParams;
  const level = levelFor(user.xp);
  const { history, badges, memberships } = await getProfile(user.id);
  const dateFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {yetki === "yok" && (
        <p className="border border-ember px-4 py-3 text-[14px] text-ember" role="alert">
          Bu sayfa yalnızca yöneticilere açık.
        </p>
      )}
      <div>
        <p className="eyebrow">{CLASS_LABEL[user.guildClass]} · {user.role === "ADMIN" ? "Yönetici" : "Oyuncu"}</p>
        <h1 className="display mt-2 text-4xl">{user.name}</h1>
        <p className="text-paper-dim">@{user.handle}</p>
      </div>

      <section className="border border-line bg-ink-2 p-5" aria-label="Seviye">
        <p className="eyebrow">Seviye {level.level} · {level.name}</p>
        <p className="num mt-2 text-3xl">{user.xp} XP</p>
        <div className="mt-3 h-2 bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={level.percent}>
          <div className="h-full bg-brass" style={{ width: `${level.percent}%` }} />
        </div>
        <p className="mt-2 text-[14px] text-paper-dim">
          {level.remaining === 0 ? "En yüksek seviyedesin." : `Sonraki seviyeye ${level.remaining} XP kaldı.`}
        </p>
        <p className="mt-1 text-[14px] text-paper-dim">
          Seri: {user.currentStreak} gün · en uzun {user.longestStreak} gün
        </p>
      </section>

      <section aria-label="Rozetler" className="space-y-2">
        <h2 className="eyebrow">Rozetler · {badges.filter((b) => b.earned).length}/{badges.length}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {badges.map((b) => (
            <li key={b.id} className={`border p-3 ${b.earned ? "border-brass bg-ink-2" : "border-line opacity-60"}`} data-testid={b.earned ? "rozet-kazanildi" : "rozet-kilitli"}>
              <p className="font-semibold">{b.icon} {b.name}</p>
              <p className="text-[13px] text-paper-dim">{b.description}</p>
              {!b.earned && <p className="num text-[12px] text-paper-faint">{b.current}/{b.threshold}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Puan geçmişi" className="space-y-2">
        <h2 className="eyebrow">Puan geçmişi</h2>
        {history.length === 0 ? (
          <p className="text-paper-dim">Henüz puan kazanmadın. Bir loncaya katılıp kart üstlen.</p>
        ) : (
          <ul className="divide-y divide-line border border-line">
            {history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 px-3 py-2 text-[14px]">
                <span>{h.note}</span>
                <span className="num shrink-0 text-brass">+{h.amount} XP</span>
                <span className="shrink-0 text-[12px] text-paper-faint">{dateFmt.format(h.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        {memberships.map((m) => (
          <Link key={m.id} href={`/lonca/${m.guild.slug}`} className="btn">{m.guild.name}</Link>
        ))}
        <Link href="/loncalar" className="btn">Loncalar</Link>
        {user.role === "ADMIN" && <Link href="/yonetici" className="btn">Yönetici paneli</Link>}
        <form action={logoutAction}>
          <button className="btn">Çıkış yap</button>
        </form>
      </div>
    </div>
  );
}

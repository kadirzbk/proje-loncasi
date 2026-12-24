import Link from "next/link";
import { requireUser } from "@/lib/session";
import { levelFor, CLASS_LABEL } from "@/lib/rules";
import { getProfile } from "@/lib/queries";
import { logoutAction } from "@/lib/actions/auth";
import { ProgressBar } from "@/components/ProgressBar";

export const metadata = { title: "Hesabım · Proje Loncası" };

/** Tek sayı gösteren küçük kutu */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-ink-2 p-3 sm:p-4">
      <dt className="eyebrow">{label}</dt>
      <dd className="num mt-1 text-xl sm:text-2xl">{value}</dd>
    </div>
  );
}

// Oyuncu profili: puan, seviye, rozetler ve puan geçmişi
export default async function HesabimPage({ searchParams }: { searchParams: Promise<{ yetki?: string }> }) {
  const user = await requireUser();
  const { yetki } = await searchParams;
  const level = levelFor(user.xp);
  const { history, badges, memberships } = await getProfile(user.id);
  const earnedCount = badges.filter((b) => b.earned).length;
  const dateFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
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
        <div className="mb-4 flex items-center gap-4">
          <p className="display flex size-16 shrink-0 items-center justify-center border border-brass text-4xl text-brass">
            {level.level}
          </p>
          <div>
            <p className="eyebrow">Seviye {level.level}</p>
            <h2 className="display text-2xl">{level.name}</h2>
          </div>
          <p className="num ml-auto text-xl text-brass sm:text-3xl">{user.xp} XP</p>
        </div>
        <ProgressBar value={level.percent} max={100} label="Seviye ilerlemesi" />
        <p className="mt-2 text-[14px] text-paper-dim">
          {level.remaining === 0 ? "En yüksek seviyedesin." : `Sonraki seviyeye ${level.remaining} XP kaldı.`}
        </p>
      </section>

      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat label="Seri" value={`${user.currentStreak} gün`} />
        <Stat label="En uzun" value={`${user.longestStreak} gün`} />
        <Stat label="Rozet" value={`${earnedCount}/${badges.length}`} />
      </dl>

      <section aria-label="Rozetler" className="space-y-3">
        <h2 className="display text-2xl">Rozetler</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {badges.map((b) => (
            <li
              key={b.id}
              className={`flex gap-4 border bg-ink-2 p-4 ${b.earned ? "border-brass" : "border-line"}`}
              data-testid={b.earned ? "rozet-kazanildi" : "rozet-kilitli"}
            >
              {/* Kazanılmamış rozetin ikonu gri görünür */}
              <span className={`text-3xl ${b.earned ? "" : "opacity-50 grayscale"}`}>{b.icon}</span>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold">{b.name}</h3>
                <p className="text-[13px] text-paper-dim">{b.description}</p>
                {b.earned ? (
                  <p className="text-[13px] font-semibold text-moss">Kazanıldı</p>
                ) : (
                  <>
                    <ProgressBar value={b.current} max={b.threshold} label={`${b.name} ilerlemesi`} />
                    <p className="num text-[12px] text-paper-dim">{b.current}/{b.threshold}</p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Puan geçmişi" className="space-y-3">
        <h2 className="display text-2xl">Puan geçmişi</h2>
        {history.length === 0 ? (
          <p className="text-paper-dim">Henüz puan kazanmadın. Bir loncaya katılıp kart üstlen.</p>
        ) : (
          <ul className="divide-y divide-line border border-line bg-ink-2">
            {history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <p>{h.note}</p>
                  <p className="text-[12px] text-paper-dim">{dateFmt.format(h.createdAt)}</p>
                </div>
                <p className="num shrink-0 text-brass">+{h.amount} XP</p>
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

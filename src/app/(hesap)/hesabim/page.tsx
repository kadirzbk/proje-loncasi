import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { levelFor, CLASS_LABEL } from "@/lib/rules";
import { logoutAction } from "../actions";

export const metadata = { title: "Hesabım · Proje Loncası" };

// Oturum okunduğu için içerik istek anında gelir; bu yüzden Suspense içinde
export default function HesabimPage(props: PageProps<"/hesabim">) {
  return (
    <Suspense fallback={<p className="eyebrow">Yükleniyor…</p>}>
      <Hesabim searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Hesabim({ searchParams }: { searchParams: PageProps<"/hesabim">["searchParams"] }) {
  const user = await requireUser();
  const { yetki } = await searchParams;
  const level = levelFor(user.xp);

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
        <div className="mt-3 h-2 bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)}>
          <div className="h-full bg-brass" style={{ width: `${Math.round(level.progress * 100)}%` }} />
        </div>
        <p className="mt-2 text-[14px] text-paper-dim">
          {level.nextXp === null ? "En yüksek seviyedesin." : `Sonraki seviyeye ${level.remaining} XP kaldı.`}
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/pano" className="btn">Panoya git</Link>
        {user.role === "ADMIN" && <Link href="/yonetici" className="btn">Yönetici paneli</Link>}
        <form action={logoutAction}>
          <button className="btn">Çıkış yap</button>
        </form>
      </div>
    </div>
  );
}

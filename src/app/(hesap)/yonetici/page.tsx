import { Suspense } from "react";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export const metadata = { title: "Yönetici · Proje Loncası" };

// Yalnızca ADMIN rolü girebilir; kontrol sunucuda yapılır (requireAdmin).
// Rozet ve görev ekleme/düzenleme 14. haftada bu sayfaya eklenecek.
export default function YoneticiPage() {
  return (
    <Suspense fallback={<p className="eyebrow">Yükleniyor…</p>}>
      <Yonetici />
    </Suspense>
  );
}

async function Yonetici() {
  const admin = await requireAdmin();
  const [users, badges, challenges, guilds] = await Promise.all([
    prisma.user.count(),
    prisma.badge.count(),
    prisma.challenge.count(),
    prisma.guild.count(),
  ]);
  const stats = [
    { label: "Kullanıcı", value: users },
    { label: "Lonca", value: guilds },
    { label: "Rozet", value: badges },
    { label: "Görev", value: challenges },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Yönetici · {admin.name}</p>
        <h1 className="display mt-2 text-4xl">Yönetici paneli</h1>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-line bg-ink-2 p-4">
            <dt className="eyebrow">{s.label}</dt>
            <dd className="num mt-1 text-3xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

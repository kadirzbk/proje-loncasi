import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getGuildBoard } from "@/lib/queries";
import { createQuestAction, joinGuildAction } from "@/lib/actions/quests";
import { ActionForm } from "@/components/ActionForm";
import { QuestCard } from "@/components/QuestCard";
import { ALLOWED_POINTS, castleFor, CLASS_LABEL } from "@/lib/rules";

const COLUMNS = [
  { status: "BACKLOG", label: "İlan Panosu" },
  { status: "IN_PROGRESS", label: "Aktif Sefer" },
  { status: "IN_REVIEW", label: "Konsey İncelemesi" },
  { status: "DONE", label: "Zaferler" },
] as const;

// Lonca panosu. Adresteki [slug] hangi lonca olduğunu söyler: /lonca/kuzey-kalesi
export default async function LoncaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  const data = await getGuildBoard(slug, user.id);
  if (!data) notFound();
  const { guild, isMember } = data;

  const castle = castleFor(guild.stone);

  if (!isMember) {
    return (
      <div className="space-y-4">
        <h1 className="display text-4xl">{guild.name}</h1>
        <p className="text-paper-dim">Panoyu görmek ve kart üstlenmek için loncaya katıl.</p>
        <ActionForm action={joinGuildAction}>
          <input type="hidden" name="guildId" value={guild.id} />
          <button className="btn btn-solid">Loncaya katıl</button>
        </ActionForm>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            {castle.name} · {guild.stone} taş
            {castle.nextStone && ` · sonraki seviye ${castle.nextStone} taşta`}
          </p>
          <h1 className="display mt-1 text-4xl">{guild.name}</h1>
          <p className="text-paper-dim">{guild.tagline}</p>
        </div>
        <Link href="/loncalar" className="btn">Tüm loncalar</Link>
      </header>

      <section aria-label="Yeni kart" className="border border-line bg-ink-2 p-4">
        <ActionForm action={createQuestAction} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="guildId" value={guild.id} />
          <label className="min-w-48 flex-1 space-y-1">
            <span className="eyebrow">Yeni kart</span>
            <input name="title" className="field w-full" placeholder="Ne yapılacak?" />
          </label>
          <select name="type" className="field" aria-label="Tür" defaultValue="CODE">
            <option value="CODE">Kod</option>
            <option value="DESIGN">Tasarım</option>
            <option value="DOCS">Doküman</option>
          </select>
          <select name="points" className="field" aria-label="Puan" defaultValue="2">
            {ALLOWED_POINTS.map((p) => (
              <option key={p} value={p}>{p} puan</option>
            ))}
          </select>
          <button className="btn btn-solid">Ekle</button>
        </ActionForm>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const quests = guild.quests.filter((q) => q.status === col.status);
          return (
            <section key={col.status} aria-label={col.label} className="space-y-3">
              <h2 className="eyebrow">
                {col.label} · {quests.length}
              </h2>
              {quests.map((q) => (
                <QuestCard key={q.id} quest={q} userId={user.id} />
              ))}
            </section>
          );
        })}
      </div>

      <section aria-label="Üyeler">
        <h2 className="eyebrow mb-2">Üyeler</h2>
        <ul className="flex flex-wrap gap-2">
          {guild.members.map((m) => (
            <li key={m.id} className="border border-line px-3 py-1 text-[13px]">
              {m.user.name} · {CLASS_LABEL[m.user.guildClass]}
              {m.userId === guild.ownerId ? " · kurucu" : ""}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

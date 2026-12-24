import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getGuildBoard } from "@/lib/queries";
import { createQuestAction, joinGuildAction } from "@/lib/actions/quests";
import { ActionForm } from "@/components/ActionForm";
import { ProgressBar } from "@/components/ProgressBar";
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
          <h1 className="display text-4xl">{guild.name}</h1>
          <p className="text-paper-dim">{guild.tagline}</p>
        </div>
        <Link href="/loncalar" className="btn">Tüm loncalar</Link>
      </header>

      <section aria-label="Kale" className="space-y-3 border border-line bg-ink-2 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="display text-xl">Kale seviyesi {castle.level} · {castle.name}</h2>
          <p className="num text-brass">
            {castle.nextStone ? `${guild.stone} / ${castle.nextStone} taş` : `${guild.stone} taş`}
          </p>
        </div>
        {/* Son seviyede nextStone null olur, çubuk dolu görünür */}
        <ProgressBar value={guild.stone} max={castle.nextStone ?? guild.stone} label="Kale ilerlemesi" />
        <p className="text-[14px] text-paper-dim">
          {castle.nextStone
            ? `Sonraki seviyeye ${castle.nextStone - guild.stone} taş kaldı. Biten her kart kaleye taş ekler.`
            : "Kale en yüksek seviyede."}
        </p>
      </section>

      <section aria-label="Yeni kart" className="border border-line bg-ink-2 p-4">
        <ActionForm action={createQuestAction}>
          <input type="hidden" name="guildId" value={guild.id} />
          {/* Telefonda iki sütun, bilgisayarda tek satır */}
          <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-[1fr_9rem_8rem_auto]">
            <label className="col-span-2 space-y-1 md:col-span-1">
              <span className="eyebrow">Yeni kart</span>
              <input name="title" className="field" placeholder="Ne yapılacak?" />
            </label>
            <label className="space-y-1">
              <span className="eyebrow">Tür</span>
              <select name="type" className="field" defaultValue="CODE">
                <option value="CODE">Kod</option>
                <option value="DESIGN">Tasarım</option>
                <option value="DOCS">Doküman</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="eyebrow">Puan</span>
              <select name="points" className="field" defaultValue="2">
                {ALLOWED_POINTS.map((p) => (
                  <option key={p} value={p}>{p} puan</option>
                ))}
              </select>
            </label>
            <button className="btn btn-solid col-span-2 md:col-span-1">Ekle</button>
          </div>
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

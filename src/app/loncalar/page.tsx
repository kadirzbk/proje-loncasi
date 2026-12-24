import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listGuilds } from "@/lib/queries";
import { joinGuildAction } from "@/lib/actions/quests";
import { ActionForm } from "@/components/ActionForm";
import { castleFor } from "@/lib/rules";

export const metadata = { title: "Loncalar · Proje Loncası" };

export default async function LoncalarPage() {
  const user = await requireUser();
  const guilds = await listGuilds(user.id);
  return (
    <div className="space-y-6">
      <h1 className="display text-4xl">Loncalar</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {guilds.map((g) => (
          <li key={g.id} className="border border-line bg-ink-2 p-5">
            <p className="eyebrow">{g.memberCount} üye · {castleFor(g.stone).name} · {g.stone} taş</p>
            <h2 className="mt-1 text-xl font-semibold">{g.name}</h2>
            <p className="text-paper-dim">{g.tagline}</p>
            <div className="mt-4">
              {g.isMember ? (
                <Link href={`/lonca/${g.slug}`} className="btn">Panoya git</Link>
              ) : (
                <ActionForm action={joinGuildAction}>
                  <input type="hidden" name="guildId" value={g.id} />
                  <button className="btn btn-solid">Loncaya katıl</button>
                </ActionForm>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

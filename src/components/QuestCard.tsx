// Panodaki tek kart. Durumuna göre kullanıcıya yapabileceği eylemi gösterir.
import { logFocusAction, reviewQuestAction, submitQuestAction, takeQuestAction } from "@/lib/actions/quests";
import { questReward } from "@/lib/rules";
import { ActionForm } from "./ActionForm";

const TYPE_LABEL = { CODE: "Kod", DESIGN: "Tasarım", DOCS: "Doküman" } as const;

interface QuestCardProps {
  userId: string;
  quest: {
    id: string;
    title: string;
    type: "CODE" | "DESIGN" | "DOCS";
    status: "BACKLOG" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    points: number;
    rewardXp: number | null;
    deliveryUrl: string | null;
    assigneeId: string | null;
    assignee: { name: string } | null;
    reviews: { id: string; status: "APPROVED" | "CHANGES_REQUESTED"; comment: string; reviewer: { name: string } }[];
    focus: { minutes: number }[];
  };
}

export function QuestCard({ quest: q, userId }: QuestCardProps) {
  const mine = q.assigneeId === userId;
  const focusMinutes = q.focus.reduce((sum, f) => sum + f.minutes, 0);
  const estimate = questReward(q.points, false, focusMinutes);

  return (
    <article className="space-y-2 border border-line bg-ink-2 p-3" data-testid="kart">
      <p className="eyebrow">
        {TYPE_LABEL[q.type]} · {q.points} puan · {q.status === "DONE" ? `${q.rewardXp} XP kazandırdı` : `bitince +${estimate} XP`}
      </p>
      <h3 className="font-semibold">{q.title}</h3>
      {q.assignee && <p className="text-[13px] text-paper-dim">Sahibi: {mine ? "sen" : q.assignee.name}</p>}
      {q.deliveryUrl && q.status !== "BACKLOG" && (
        <a href={q.deliveryUrl} className="block truncate text-[13px] text-ice underline" target="_blank" rel="noreferrer">
          {q.deliveryUrl}
        </a>
      )}
      {q.reviews.map((r) => (
        <p key={r.id} className="text-[13px] text-paper-dim">
          {r.reviewer.name}: {r.status === "APPROVED" ? "onayladı" : "değişiklik istedi"}
          {r.comment ? ` · ${r.comment}` : ""}
        </p>
      ))}

      {q.status === "BACKLOG" && (
        <ActionForm action={takeQuestAction}>
          <input type="hidden" name="questId" value={q.id} />
          <button className="btn w-full">Üstlen</button>
        </ActionForm>
      )}

      {q.status === "IN_PROGRESS" && mine && (
        <>
          <ActionForm action={submitQuestAction} className="space-y-2">
            <input type="hidden" name="questId" value={q.id} />
            <input name="deliveryUrl" className="field w-full" placeholder="Teslimat bağlantısı (PR, Figma…)" aria-label="Teslimat bağlantısı" />
            <button className="btn btn-solid w-full">İncelemeye gönder</button>
          </ActionForm>
          <ActionForm action={logFocusAction}>
            <input type="hidden" name="questId" value={q.id} />
            <input type="hidden" name="minutes" value="25" />
            <button className="btn w-full">25 dk odak kaydet {focusMinutes > 0 ? `(${focusMinutes} dk)` : ""}</button>
          </ActionForm>
        </>
      )}

      {q.status === "IN_REVIEW" && !mine && (
        <ActionForm action={reviewQuestAction} className="space-y-2">
          <input type="hidden" name="questId" value={q.id} />
          <input name="comment" className="field w-full" placeholder="Yorum (isteğe bağlı)" aria-label="Yorum" />
          <div className="flex gap-2">
            <button name="decision" value="APPROVED" className="btn btn-solid flex-1">Onayla</button>
            <button name="decision" value="CHANGES_REQUESTED" className="btn flex-1">Değişiklik iste</button>
          </div>
        </ActionForm>
      )}
      {q.status === "IN_REVIEW" && mine && (
        <p className="text-[13px] text-paper-dim">Takım arkadaşının onayı bekleniyor.</p>
      )}
    </article>
  );
}

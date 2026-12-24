// Panodaki tek kart. Durumuna göre kullanıcıya yapabileceği eylemi gösterir.
import { logFocusAction, reviewQuestAction, submitQuestAction, takeQuestAction } from "@/lib/actions/quests";
import type { ReactNode } from "react";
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

/** Kartın üstündeki küçük etiket: tür, puan, XP */
function Tag({ children, className }: { children: ReactNode; className: string }) {
  return <span className={`num border px-2 py-0.5 text-[12px] ${className}`}>{children}</span>;
}

export function QuestCard({ quest: q, userId }: QuestCardProps) {
  const mine = q.assigneeId === userId;
  const focusMinutes = q.focus.reduce((sum, f) => sum + f.minutes, 0);
  const estimate = questReward(q.points, false, focusMinutes);
  const done = q.status === "DONE";

  return (
    <article className="space-y-3 border border-line bg-ink-2 p-4" data-testid="kart">
      <div className="flex flex-wrap gap-2">
        <Tag className="border-line text-ice">{TYPE_LABEL[q.type]}</Tag>
        <Tag className="border-line text-paper-dim">{q.points} puan</Tag>
        {/* Biten kartta kazanılan XP, diğerlerinde tahmini XP yazar */}
        <Tag className={done ? "border-moss text-moss" : "border-brass text-brass"}>
          {done ? `${q.rewardXp} XP kazandırdı` : `bitince +${estimate} XP`}
        </Tag>
      </div>
      <h3 className="text-[16px] font-semibold break-words">{q.title}</h3>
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
          <ActionForm action={submitQuestAction} className="flex flex-col gap-2">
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
        <ActionForm action={reviewQuestAction} className="flex flex-col gap-2">
          <input type="hidden" name="questId" value={q.id} />
          <input name="comment" className="field w-full" placeholder="Yorum (isteğe bağlı)" aria-label="Yorum" />
          <div className="grid gap-2">
            <button name="decision" value="APPROVED" className="btn btn-solid">Onayla</button>
            <button name="decision" value="CHANGES_REQUESTED" className="btn">Değişiklik iste</button>
          </div>
        </ActionForm>
      )}
      {q.status === "IN_REVIEW" && mine && (
        <p className="text-[13px] text-paper-dim">Takım arkadaşının onayı bekleniyor.</p>
      )}
    </article>
  );
}

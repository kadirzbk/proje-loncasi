"use client";
// Sayfanın köşesinde beliren bildirimler: kazanılan XP, yeni rozet, seviye atlama.
// Kart onaylanınca başka sütuna geçtiği için bildirim kartın içinde değil, sayfa genelinde durur.
import { createContext, useContext, useState, type ReactNode } from "react";
import type { ActionResult } from "@/lib/actions/quests";

const NoticeContext = createContext<(result: ActionResult) => void>(() => {});

export const useNotice = () => useContext(NoticeContext);

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<(ActionResult & { id: string })[]>([]);

  function show(result: ActionResult) {
    const id = crypto.randomUUID();
    setItems((list) => [...list, { ...result, id }]);
    setTimeout(() => setItems((list) => list.filter((item) => item.id !== id)), 7000);
  }

  return (
    <NoticeContext value={show}>
      {children}
      <div className="fixed right-4 bottom-4 z-50 w-80 max-w-[calc(100vw-2rem)] space-y-2" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className="border border-line bg-ink-2 p-3 shadow-lg">
            {item.message && <p className="text-[14px] text-moss">{item.message}</p>}
            {item.gain && <GainNotice gain={item.gain} />}
          </div>
        ))}
      </div>
    </NoticeContext>
  );
}

/** Kazanılan puan, seviye ve rozetler */
function GainNotice({ gain }: { gain: NonNullable<ActionResult["gain"]> }) {
  return (
    <div className="mt-2 space-y-1 border border-brass bg-ink-3 p-3 text-[13px]" data-testid="kazanc">
      <p className="num text-brass">+{gain.xp} XP</p>
      {gain.notes.map((note) => (
        <p key={note} className="text-paper-dim">{note}</p>
      ))}
      {gain.levelUp && <p className="text-moss">Seviye atladın: {gain.levelUp.level} · {gain.levelUp.name}</p>}
      {gain.newBadges.map((b) => (
        <p key={b.name} className="text-moss">Yeni rozet: {b.icon} {b.name}</p>
      ))}
    </div>
  );
}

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
          <div key={item.id} className={`rise border bg-ink-2 p-4 shadow-lg ${item.gain ? "border-brass" : "border-line"}`}>
            {item.gain && <GainNotice gain={item.gain} />}
            {item.message && <p className="text-[14px] text-moss">{item.message}</p>}
          </div>
        ))}
      </div>
    </NoticeContext>
  );
}

/** Kazanılan puan, seviye ve rozetler */
function GainNotice({ gain }: { gain: NonNullable<ActionResult["gain"]> }) {
  return (
    <div className="mb-3 space-y-2 text-[13px]" data-testid="kazanc">
      <p className="display text-4xl text-brass">+{gain.xp} XP</p>
      {gain.notes.map((note) => (
        <p key={note} className="text-paper-dim">{note}</p>
      ))}
      {gain.levelUp && (
        <Highlight icon="⬆️" title="Seviye atladın!" text={`Seviye ${gain.levelUp.level} · ${gain.levelUp.name}`} />
      )}
      {gain.newBadges.map((b) => (
        <Highlight key={b.name} icon={b.icon} title="Yeni rozet!" text={b.name} />
      ))}
    </div>
  );
}

/** Seviye ve rozet için ikonlu, öne çıkan kutu */
function Highlight({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3 border border-moss bg-ink-3 p-3">
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="font-semibold text-moss">{title}</p>
        <p className="text-[15px]">{text}</p>
      </div>
    </div>
  );
}

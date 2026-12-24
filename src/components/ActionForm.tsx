"use client";
// Server Action'a bağlı form. Hatayı formun altında, başarılı sonucu bildirim olarak gösterir.
import { useActionState, type ReactNode } from "react";
import type { ActionResult } from "@/lib/actions/quests";
import { useNotice } from "./Notices";

export function ActionForm({
  action,
  children,
  className,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  className?: string;
}) {
  const showNotice = useNotice();
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult, formData: FormData) => {
      const result = await action(prev, formData);
      if (result.ok) showNotice(result);
      return result;
    },
    { ok: true },
  );

  return (
    <form action={formAction} className={className} aria-busy={pending}>
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {!state.ok && (
        <p role="alert" className="mt-2 text-[13px] text-ember">
          {state.message}
        </p>
      )}
    </form>
  );
}

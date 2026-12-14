"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "../actions";
import { FormField } from "@/components/FormField";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="space-y-4 border border-line bg-ink-2 p-6">
      <FormField label="E-posta" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <FormField label="Şifre" name="password" type="password" autoComplete="current-password" error={state.fieldErrors?.password} />
      {state.error && <p className="text-[14px] text-ember" role="alert">{state.error}</p>}
      <button className="btn btn-solid w-full" disabled={pending}>
        {pending ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
      <p className="text-[14px] text-paper-dim">
        Hesabın yok mu? <Link href="/kayit" className="text-brass underline">Kayıt ol</Link>
      </p>
    </form>
  );
}

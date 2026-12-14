"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "../actions";
import { FormField } from "@/components/FormField";

const CLASSES = [
  { value: "ARCHITECT", label: "Mimar (tasarım)" },
  { value: "BLACKSMITH", label: "Demirci (backend)" },
  { value: "RANGER", label: "Muhafız (frontend)" },
  { value: "SCOUT", label: "Gözcü (test ve doküman)" },
];

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, {});
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4 border border-line bg-ink-2 p-6">
      <FormField label="Ad soyad" name="name" autoComplete="name" defaultValue={v.name} error={e.name} />
      <FormField label="Kullanıcı adı" name="handle" autoComplete="username" defaultValue={v.handle} error={e.handle} />
      <FormField label="E-posta" name="email" type="email" autoComplete="email" defaultValue={v.email} error={e.email} />
      <FormField label="Şifre (en az 8 karakter)" name="password" type="password" autoComplete="new-password" error={e.password} />
      <FormField label="Şifre tekrar" name="passwordAgain" type="password" autoComplete="new-password" error={e.passwordAgain} />
      <label className="block space-y-1.5">
        <span className="eyebrow">Sınıfın</span>
        <select name="guildClass" className="field w-full" defaultValue={v.guildClass || "RANGER"}>
          {CLASSES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        {e.guildClass && <span className="block text-[13px] text-ember">{e.guildClass}</span>}
      </label>
      {state.error && <p className="text-[14px] text-ember" role="alert">{state.error}</p>}
      <button className="btn btn-solid w-full" disabled={pending}>
        {pending ? "Hesap açılıyor…" : "Kayıt ol"}
      </button>
      <p className="text-[14px] text-paper-dim">
        Zaten hesabın var mı? <Link href="/giris" className="text-brass underline">Giriş yap</Link>
      </p>
    </form>
  );
}

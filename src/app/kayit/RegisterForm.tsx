"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction } from "@/lib/actions/auth";
import { FormField } from "@/components/FormField";

const CLASSES = [
  { value: "ARCHITECT", name: "Mimar", role: "Tasarım", color: "var(--color-brass)" },
  { value: "BLACKSMITH", name: "Demirci", role: "Backend", color: "var(--color-ember)" },
  { value: "RANGER", name: "Muhafız", role: "Frontend", color: "var(--color-moss)" },
  { value: "SCOUT", name: "Gözcü", role: "Test & Doküman", color: "var(--color-ice)" },
];

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, {});
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};
  const [selectedClass, setSelectedClass] = useState(v.guildClass || "RANGER");

  return (
    <div className="notch border border-line border-t-2 border-t-brass bg-ink-2 p-5 sm:p-7">
      <div className="mb-6 grid grid-cols-2 border border-line bg-ink p-1" role="navigation" aria-label="Hesap geçişi">
        <Link
          href="/giris"
          className="py-2 text-center text-[13px] font-semibold text-paper-dim transition-colors hover:text-paper"
        >
          Giriş yap
        </Link>
        <span
          aria-current="page"
          className="bg-brass py-2 text-center text-[13px] font-semibold text-[var(--color-on-brass)]"
        >
          Kayıt ol
        </span>
      </div>

      <form action={action} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Ad soyad"
            name="name"
            autoComplete="name"
            placeholder="Ada Demir"
            defaultValue={v.name}
            error={e.name}
          />
          <FormField
            label="Kullanıcı adı"
            name="handle"
            autoComplete="username"
            placeholder="ada-demir"
            prefix="@"
            hint="a-z, 0-9, -"
            defaultValue={v.handle}
            error={e.handle}
          />
        </div>

        <FormField
          label="E-posta"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="ada@lonca.dev"
          defaultValue={v.email}
          error={e.email}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Şifre"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="En az 8 karakter"
            hint="min. 8"
            error={e.password}
          />
          <FormField
            label="Şifre tekrar"
            name="passwordAgain"
            type="password"
            autoComplete="new-password"
            placeholder="Şifreni tekrar gir"
            error={e.passwordAgain}
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="eyebrow">Sınıfın</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {CLASSES.map((c) => {
              const active = selectedClass === c.value;
              return (
                <label
                  key={c.value}
                  className={`flex cursor-pointer items-center gap-2.5 border p-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brass ${
                    active
                      ? "border-brass bg-ink-3"
                      : "border-line bg-ink hover:border-paper-faint"
                  }`}
                >
                  <input
                    type="radio"
                    name="guildClass"
                    value={c.value}
                    checked={active}
                    onChange={() => setSelectedClass(c.value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="h-7 w-1 shrink-0"
                    style={{ background: c.color }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-paper">{c.name}</span>
                    <span className="block truncate text-[12px] text-paper-dim">{c.role}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {e.guildClass && <span className="block text-[13px] text-ember">{e.guildClass}</span>}
        </fieldset>

        {state.error && (
          <p
            className="border border-ember/60 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-[13px] text-ember"
            role="alert"
          >
            {state.error}
          </p>
        )}

        <button className="btn btn-solid w-full justify-center py-2.5" disabled={pending}>
          {pending ? "Hesap açılıyor…" : "Kayıt ol"}
        </button>
      </form>

      <p className="mt-5 border-t border-line pt-4 text-[13px] text-paper-dim">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="font-semibold text-brass hover:underline">
          Giriş yap
        </Link>
      </p>
    </div>
  );
}

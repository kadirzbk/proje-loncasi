"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { FormField } from "@/components/FormField";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});

  return (
    <div className="notch border border-line border-t-2 border-t-brass bg-ink-2 p-5 sm:p-7">
      <div className="mb-6 grid grid-cols-2 border border-line bg-ink p-1" role="navigation" aria-label="Hesap geçişi">
        <span
          aria-current="page"
          className="bg-brass py-2 text-center text-[13px] font-semibold text-[var(--color-on-brass)]"
        >
          Giriş yap
        </span>
        <Link
          href="/kayit"
          className="py-2 text-center text-[13px] font-semibold text-paper-dim transition-colors hover:text-paper"
        >
          Kayıt ol
        </Link>
      </div>

      <form action={action} className="space-y-4">
        <FormField
          label="E-posta"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="ada@lonca.dev"
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
        />
        <FormField
          label="Şifre"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Şifreni gir"
          error={state.fieldErrors?.password}
        />

        {state.error && (
          <p
            className="border border-ember/60 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-[13px] text-ember"
            role="alert"
          >
            {state.error}
          </p>
        )}

        <button className="btn btn-solid w-full justify-center py-2.5" disabled={pending}>
          {pending ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
      </form>

      <div className="mt-5 space-y-3 border-t border-line pt-4">
        <p className="text-[13px] text-paper-dim">
          Hesabın yok mu?{" "}
          <Link href="/kayit" className="font-semibold text-brass hover:underline">
            Hemen kayıt ol
          </Link>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-ink-3/60 px-3 py-2 text-[12px]">
          <span className="eyebrow">Demo hesap</span>
          <span className="num text-paper-dim">ada@lonca.dev · lonca1234</span>
        </div>
      </div>
    </div>
  );
}

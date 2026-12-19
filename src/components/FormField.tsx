"use client";

import { useState } from "react";

// Etiketli form alanı ve hata mesajı
export function FormField({
  label,
  name,
  type = "text",
  defaultValue,
  error,
  autoComplete,
  placeholder,
  hint,
  prefix,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  prefix?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline justify-between gap-2">
        <span className="eyebrow">{label}</span>
        {hint && <span className="text-[11px] text-paper-faint">{hint}</span>}
      </span>
      <span className="relative flex items-center">
        {prefix && (
          <span
            aria-hidden="true"
            className="num pointer-events-none absolute left-3 select-none text-[14px] text-paper-faint"
          >
            {prefix}
          </span>
        )}
        <input
          className={`field w-full ${prefix ? "!pl-7" : ""} ${isPassword ? "!pr-16" : ""}`}
          name={name}
          type={inputType}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-hata` : undefined}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-paper-dim transition-colors hover:text-brass"
            aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
          >
            {showPassword ? "Gizle" : "Göster"}
          </button>
        )}
      </span>
      {error && (
        <span id={`${name}-hata`} className="block text-[13px] text-ember">
          {error}
        </span>
      )}
    </label>
  );
}

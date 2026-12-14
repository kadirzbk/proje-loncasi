// Etiketli form alanı ve hata mesajı
export function FormField({
  label,
  name,
  type = "text",
  defaultValue,
  error,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="eyebrow">{label}</span>
      <input
        className="field w-full"
        name={name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-hata` : undefined}
      />
      {error && (
        <span id={`${name}-hata`} className="block text-[13px] text-ember">
          {error}
        </span>
      )}
    </label>
  );
}

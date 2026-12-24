// İlerleme çubuğu. Kale, seviye ve rozetlerde ortak kullanılır.
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = Math.min(Math.round((value / max) * 100), 100);

  return (
    <div
      className="h-2 bg-line"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="h-full bg-brass" style={{ width: `${percent}%` }} />
    </div>
  );
}

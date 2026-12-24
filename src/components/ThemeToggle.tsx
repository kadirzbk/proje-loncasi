"use client";

// Koyu/açık tema düğmesi: <html> etiketine "dark" sınıfını ekler ya da çıkarır.
// Seçim localStorage'da saklanır; sayfa yenilenince app/layout.tsx içindeki betik onu okur.
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("tema", isDark ? "koyu" : "acik");
}

export function ThemeToggle() {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Temayı değiştir" className="btn !gap-2 !px-2.5 !py-1.5 text-[12px]">
      {/* Açık temadayken ay, koyu temadayken güneş görünür */}
      <svg
        className="dark:hidden"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <svg
        className="hidden dark:block"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
      <span className="hidden sm:inline">Tema</span>
    </button>
  );
}

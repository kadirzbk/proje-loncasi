import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Kayıt · Proje Loncası" };

const CLASS_CARDS = [
  { name: "Mimar", role: "Tasarım", desc: "Arayüz, görsel akış ve tasarım kartları.", color: "var(--color-brass)" },
  { name: "Demirci", role: "Backend", desc: "Sunucu, veritabanı ve API geliştirme.", color: "var(--color-ember)" },
  { name: "Muhafız", role: "Frontend", desc: "Bileşenler, ekranlar ve kullanıcı deneyimi.", color: "var(--color-moss)" },
  { name: "Gözcü", role: "Test & Doküman", desc: "İnceleme, kalite kontrol ve planlama.", color: "var(--color-ice)" },
];

export default function KayitPage() {
  return (
    <div className="rise grid items-start gap-8 py-2 sm:py-6 lg:grid-cols-[0.9fr_1.15fr] lg:gap-12">
      <section className="space-y-5 lg:sticky lg:top-8">
        <div className="space-y-3">
          <p className="eyebrow">Yeni üye · Loncaya katıl</p>
          <h1 className="display text-[clamp(34px,6vw,54px)] leading-[0.95]">
            Sınıfını seç. <span className="text-brass">Yerini al.</span>
          </h1>
          <p className="max-w-md text-[15px] text-paper-dim sm:text-[16px]">
            Hesabını oluştur, uzmanlık sınıfını belirle. Tamamladığın kartlar profilinde birikir ve lonca kaleni yükseltir.
          </p>
        </div>

        <div className="hidden grid-cols-2 gap-2.5 pt-2 lg:grid">
          {CLASS_CARDS.map((c) => (
            <div
              key={c.name}
              className="border border-line bg-ink-2/80 p-3.5"
              style={{ borderTop: `2px solid ${c.color}` }}
            >
              <p className="eyebrow">{c.role}</p>
              <p className="display mt-1 text-[18px]">{c.name}</p>
              <p className="mt-1 text-[12px] text-paper-dim">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="w-full">
        <RegisterForm />
      </section>
    </div>
  );
}

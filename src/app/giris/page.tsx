import { LoginForm } from "./LoginForm";

export const metadata = { title: "Giriş · Proje Loncası" };

const HIGHLIGHTS = [
  { tag: "XP", title: "Onaylı zaferler", desc: "Bitirdiğin her görev takım onayıyla puan ve seviye kazandırır." },
  { tag: "KALE", title: "Ortak savunma", desc: "Kod, tasarım ve doküman teslimleri lonca kalesini büyütür." },
  { tag: "SERİ", title: "Düzenli tempo", desc: "Odak oturumları ve günlük seri ile rozetlerin kilidini aç." },
];

export default function GirisPage() {
  return (
    <div className="rise grid items-center gap-8 py-2 sm:py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
      <section className="space-y-5">
        <div className="space-y-3">
          <p className="eyebrow">Lonca kapısı · Oturum</p>
          <h1 className="display text-[clamp(34px,6vw,56px)] leading-[0.95]">
            Kaleye <span className="text-brass">dön.</span>
          </h1>
          <p className="max-w-md text-[15px] text-paper-dim sm:text-[16px]">
            Görev panosu, akran incelemeleri ve odak oturumları seni bekliyor. Hesabına girip kaldığın yerden devam et.
          </p>
        </div>

        <ul className="hidden gap-2.5 pt-2 sm:grid sm:grid-cols-3 lg:grid-cols-1">
          {HIGHLIGHTS.map((item) => (
            <li
              key={item.tag}
              className="flex items-start gap-3 border border-line bg-ink-2/80 p-3.5"
            >
              <span className="num mt-0.5 shrink-0 border border-brass/50 bg-ink-3 px-2 py-0.5 text-[11px] font-medium text-brass">
                {item.tag}
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-paper">{item.title}</p>
                <p className="mt-0.5 text-[13px] text-paper-dim">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="w-full">
        <LoginForm />
      </section>
    </div>
  );
}

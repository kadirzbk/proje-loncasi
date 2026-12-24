// Formlardan ve API'den gelen girdilerin sunucuda doğrulanması.
// İstemcideki kontroller kullanıcıya kolaylık içindir; asıl karar burada verilir.
import { z } from "zod";
import { ALLOWED_POINTS, FOCUS_MAX_MINUTES } from "@/lib/rules";

export const GUILD_CLASSES = ["ARCHITECT", "BLACKSMITH", "RANGER", "SCOUT"] as const;

export const loginSchema = z.object({
  email: z.email("Geçerli bir e-posta yaz.").trim().toLowerCase(),
  password: z.string().min(1, "Şifreni yaz."),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Ad en az 2 harf olmalı.").max(50, "Ad en fazla 50 harf olabilir."),
    handle: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]{3,20}$/, "Kullanıcı adı 3-20 karakter olmalı: küçük harf, rakam ve tire."),
    email: z.email("Geçerli bir e-posta yaz.").trim().toLowerCase(),
    password: z.string().min(8, "Şifre en az 8 karakter olmalı.").max(72, "Şifre en fazla 72 karakter olabilir."),
    passwordAgain: z.string(),
    guildClass: z.enum(GUILD_CLASSES, "Bir sınıf seç."),
  })
  .refine((d) => d.password === d.passwordAgain, {
    message: "Şifreler aynı değil.",
    path: ["passwordAgain"],
  });

/** Form durumu: Server Action'ların useActionState ile döndürdüğü değer */
export type FormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

/** zod hatalarını alan adı → ilk mesaj biçimine çevirir */
export function fieldErrors(error: z.ZodError): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/* ---------------- Lonca ve kart eylemleri ---------------- */

const id = z.string().min(1).max(40);

export const questCreateSchema = z.object({
  guildId: id,
  title: z.string().trim().min(3, "Başlık en az 3 harf olmalı.").max(80, "Başlık en fazla 80 harf olabilir."),
  type: z.enum(["CODE", "DESIGN", "DOCS"], "Kart türü seç."),
  points: z.coerce.number().refine((n) => ALLOWED_POINTS.includes(n), "Puan 1, 2, 3, 5 ya da 8 olmalı."),
});

export const questSubmitSchema = z.object({
  questId: id,
  deliveryUrl: z.url({ protocol: /^https?$/, error: "Teslimat için http ya da https ile başlayan bir bağlantı yaz." }).max(300),
});

export const reviewSchema = z.object({
  questId: id,
  decision: z.enum(["APPROVED", "CHANGES_REQUESTED"]),
  comment: z.string().trim().max(300, "Yorum en fazla 300 harf olabilir.").default(""),
});

export const focusSchema = z.object({
  minutes: z.coerce.number().int().min(5, "Odak en az 5 dakika olmalı.").max(FOCUS_MAX_MINUTES, `Tek seferde en fazla ${FOCUS_MAX_MINUTES} dakika kaydedilebilir.`),
  questId: id.optional(),
});

export const idSchema = z.object({ id });

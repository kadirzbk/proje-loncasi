// Formlardan ve API'den gelen girdilerin sunucuda doğrulanması.
// İstemcideki kontroller kullanıcıya kolaylık içindir; asıl karar burada verilir.
import { z } from "zod";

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

export type RegisterInput = z.infer<typeof registerSchema>;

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

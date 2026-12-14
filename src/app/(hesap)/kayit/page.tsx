import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Kayıt · Proje Loncası" };

export default function KayitPage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="display text-4xl">Kayıt ol</h1>
      <RegisterForm />
    </div>
  );
}

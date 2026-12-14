import { LoginForm } from "./LoginForm";

export const metadata = { title: "Giriş · Proje Loncası" };

export default function GirisPage() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="display text-4xl">Giriş</h1>
      <LoginForm />
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { loginAction } from "@/lib/auth-actions";

export const metadata: Metadata = {
  title: "Вход",
  description: "Представься — это фейковый логин без БД, нужен для защищённых роутов.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Вход</h1>
        <p className="text-sm text-[color:var(--muted)]">
          Фейковая авторизация без БД: имя кладём в cookie, Phase 2 заменит это
          на настоящий auth.
        </p>
      </header>
      <form action={loginAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-[color:var(--muted)]">Имя</span>
          <input
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={40}
            autoComplete="name"
            autoFocus
            className="h-11 rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] px-3 text-sm outline-none focus:border-[color:var(--accent)]"
          />
        </label>
        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-full bg-[color:var(--accent)] px-5 text-sm font-medium text-[color:var(--background)] transition-opacity hover:opacity-90"
        >
          Войти
        </button>
      </form>
    </section>
  );
}

async function LoginError({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  if (params?.error !== "invalid") return null;
  return (
    <p className="text-sm text-red-500">
      Имя должно быть от 2 до 40 символов.
    </p>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Дашборд",
  description: "Твой прогресс и рекомендации.",
};

export default function DashboardPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Дашборд</h1>
      <Suspense
        fallback={
          <p className="text-[color:var(--muted)]">Загружаем профиль…</p>
        }
      >
        <Greeting />
      </Suspense>
    </section>
  );
}

async function Greeting() {
  const name = await getCurrentUser();
  return (
    <p className="text-[color:var(--muted)]">
      Привет, {name ?? "гость"}. Эпик 5 наполнит эту страницу стримящимися
      блоками.
    </p>
  );
}

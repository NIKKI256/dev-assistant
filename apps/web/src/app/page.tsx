import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Главная",
  description:
    "Тренажёр фронтенд-собеседований: разбираем темы, проходим квизы и общаемся с AI-интервьюером.",
};

export default function HomePage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-8 px-6 py-24 sm:py-32">
      <span className="rounded-full border border-[color:var(--border)] px-3 py-1 text-xs uppercase tracking-wide text-[color:var(--muted)]">
        Phase 1 · MVP
      </span>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Готовься к фронтенд-собесам не по статьям, а по кругам вопросов.
      </h1>
      <p className="max-w-xl text-lg text-[color:var(--muted)]">
        Выбираешь тему, читаешь короткую теорию, прогоняешь квиз, потом
        разговариваешь с AI-интервьюером и видишь прогресс на дашборде.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/topics"
          className="inline-flex h-11 items-center rounded-full bg-[color:var(--accent)] px-5 text-sm font-medium text-[color:var(--background)] transition-opacity hover:opacity-90"
        >
          Выбрать тему
        </Link>
        <Link
          href="/topics"
          className="inline-flex h-11 items-center rounded-full border border-[color:var(--border)] px-5 text-sm font-medium transition-colors hover:bg-[color:var(--card)]"
        >
          Посмотреть каталог
        </Link>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { SearchBox } from "./_components/search-box";

export const metadata: Metadata = {
  title: "Поиск вопросов",
  description: "Поиск по базе вопросов тренажёра по подстроке в формулировке.",
};

export default function SearchPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Поиск вопросов</h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Автокомплит по формулировкам. Запросы дебаунсятся на 250 мс и
          дедуплицируются TanStack Query.
        </p>
      </header>
      <SearchBox />
    </section>
  );
}

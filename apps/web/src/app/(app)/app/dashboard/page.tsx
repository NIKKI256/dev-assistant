import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getAllTopics } from "@/content/topics";
import { aggregateByTopic, getProgress } from "@/lib/progress";

export const metadata: Metadata = {
  title: "Дашборд",
  description: "Твой прогресс и рекомендации.",
};

export default function DashboardPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Дашборд</h1>
        <Suspense
          fallback={
            <p className="text-[color:var(--muted)]">Загружаем профиль…</p>
          }
        >
          <Greeting />
        </Suspense>
      </header>

      <Suspense fallback={<ProgressWidgetSkeleton />}>
        <ProgressWidget />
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

async function ProgressWidget() {
  const progress = await getProgress();
  const stats = aggregateByTopic(progress);
  const topics = getAllTopics();
  const rows = topics
    .map((topic) => ({ topic, stats: stats.get(topic.slug) }))
    .filter(
      (
        row,
      ): row is {
        topic: (typeof topics)[number];
        stats: NonNullable<ReturnType<typeof stats.get>>;
      } => row.stats !== undefined && row.stats.total > 0,
    );

  return (
    <article className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">Твой прогресс</h2>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[color:var(--border)] p-5 text-sm text-[color:var(--muted)]">
          Пока нет пройденных вопросов.{" "}
          <Link
            href="/topics"
            className="text-[color:var(--foreground)] underline-offset-4 hover:underline"
          >
            Выбери тему
          </Link>{" "}
          и начни квиз.
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-[color:var(--border)] overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--card)]">
          {rows.map(({ topic, stats }) => {
            const ratio = Math.round((stats.correct / stats.total) * 100);
            return (
              <li
                key={topic.slug}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <Link
                  href={`/app/quiz/${topic.slug}`}
                  className="font-medium hover:underline"
                >
                  {topic.title}
                </Link>
                <span className="text-sm text-[color:var(--muted)]">
                  {stats.correct}/{stats.total}
                  <span className="ml-2 inline-block w-10 text-right">
                    {ratio}%
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

function ProgressWidgetSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="h-5 w-32 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="h-24 animate-pulse rounded-xl bg-[color:var(--border)]" />
    </div>
  );
}

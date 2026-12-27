import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { getAllTopics } from "@/content/topics";
import { getAllQuestionsCached } from "@/lib/questions";
import { aggregateByTopic, getProgress } from "@/lib/progress";

// Искусственная задержка — симулируем "медленный расчёт рекомендации".
// В Фазе 2 это уедет в бек (эвристика/ML) и пропадёт.
const SLEEP_MS = 1500;

export async function RecommendedTopic() {
  await new Promise<void>((resolve) => setTimeout(resolve, SLEEP_MS));

  const [questions, progress] = await Promise.all([
    getAllQuestionsCached(),
    getProgress(),
  ]);
  const topics = getAllTopics();
  const stats = aggregateByTopic(progress);

  // Топики с хотя бы одним вопросом — иначе рекомендовать нечего.
  const playable = topics.filter((t) =>
    questions.some((q) => q.topicSlug === t.slug),
  );
  if (playable.length === 0) {
    return (
      <article className="flex flex-col gap-2 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5">
        <h2 className="text-lg font-medium">Рекомендованная тема</h2>
        <p className="text-sm text-[color:var(--muted)]">
          Пока нет тем с вопросами.
        </p>
      </article>
    );
  }

  // Эвристика: первая тема без ответов → её. Иначе — тема с самым низким ratio.
  const untouched = playable.find((t) => !stats.has(t.slug));
  const recommended =
    untouched ??
    playable.reduce((worst, t) => {
      const w = stats.get(worst.slug);
      const c = stats.get(t.slug);
      if (!w || !c) return worst;
      const worstRatio = w.correct / w.total;
      const currentRatio = c.correct / c.total;
      return currentRatio < worstRatio ? t : worst;
    }, playable[0]);

  const reason = untouched
    ? "Ты её ещё не проходил — старт с чистого листа."
    : "Здесь у тебя самый низкий процент правильных — добить.";

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5">
      <h2 className="text-lg font-medium">Рекомендованная тема</h2>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link
            href={`/app/quiz/${recommended.slug}`}
            className="text-base font-medium underline-offset-4 hover:underline"
          >
            {recommended.title}
          </Link>
          <p className="text-sm text-[color:var(--muted)]">{reason}</p>
        </div>
        <Link
          href={`/app/quiz/${recommended.slug}`}
          className="shrink-0 self-center rounded-full border border-[color:var(--border)] px-4 py-1.5 text-sm hover:bg-[color:var(--border)]"
        >
          Начать →
        </Link>
      </div>
    </article>
  );
}

export function RecommendedTopicSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5">
      <Skeleton className="h-5 w-48" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex w-full flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-24 rounded-full" />
      </div>
    </div>
  );
}

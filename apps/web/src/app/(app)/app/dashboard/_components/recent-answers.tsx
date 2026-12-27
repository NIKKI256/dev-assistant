import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { getAllTopics } from "@/content/topics";
import { getAllQuestionsCached } from "@/lib/questions";
import { getProgress } from "@/lib/progress";

// Намеренно медленный блок — пусть streaming виден невооружённым глазом.
const SLEEP_MS = 2500;
const MAX_ROWS = 5;

export async function RecentAnswers() {
  await new Promise<void>((resolve) => setTimeout(resolve, SLEEP_MS));

  const [progress, questions] = await Promise.all([
    getProgress(),
    getAllQuestionsCached(),
  ]);
  const topics = getAllTopics();

  const rows = [...progress]
    .sort((a, b) => b.answeredAt - a.answeredAt)
    .slice(0, MAX_ROWS)
    .map((entry) => {
      const question = questions.find((q) => q.id === entry.questionId);
      const topic = topics.find((t) => t.slug === entry.topicSlug);
      return { entry, question, topic };
    });

  return (
    <article className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">Последние пройденные вопросы</h2>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[color:var(--border)] p-5 text-sm text-[color:var(--muted)]">
          Пока ни одного ответа — пройди любой квиз, и здесь появится лента.
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-[color:var(--border)] overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--card)]">
          {rows.map(({ entry, question, topic }) => (
            <li
              key={entry.questionId + entry.answeredAt}
              className="flex items-start justify-between gap-3 px-5 py-3"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-sm font-medium">
                  {question?.prompt ?? entry.questionId}
                </span>
                {topic ? (
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="text-xs text-[color:var(--muted)] underline-offset-4 hover:underline"
                  >
                    {topic.title}
                  </Link>
                ) : null}
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                  entry.correct
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                }`}
              >
                {entry.correct ? "верно" : "мимо"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function RecentAnswersSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-5 w-56" />
      <Skeleton className="h-40 rounded-xl" />
    </div>
  );
}

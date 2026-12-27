import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { TopicSlug } from "@/content/topic.types";
import { getTopicBySlug } from "@/content/topics";
import { getQuestionsByTopic } from "@/lib/questions";
import { getProgress } from "@/lib/progress";
import { restartQuizAction } from "@/lib/quiz-actions";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) return { title: "Результат квиза" };
  return {
    title: `Результат · ${topic.title}`,
    description: `Итог прохождения квиза по теме ${topic.title}.`,
  };
}

export default function QuizResultPage(props: PageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ResultPageContent params={props.params} />
    </Suspense>
  );
}

async function ResultPageContent({ params }: PageProps) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) notFound();

  const questions = await getQuestionsByTopic(topic.slug);

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <Link
        href={`/topics/${topic.slug}`}
        className="text-sm text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
      >
        ← К теме «{topic.title}»
      </Link>

      <h1 className="text-3xl font-semibold tracking-tight">
        Результат · {topic.title}
      </h1>

      {questions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[color:var(--border)] p-6 text-sm text-[color:var(--muted)]">
          По этой теме пока нет вопросов — считать нечего.
        </p>
      ) : (
        <Suspense
          fallback={
            <p className="text-[color:var(--muted)]">Считаем результат…</p>
          }
        >
          <ResultSummary topicSlug={topic.slug} total={questions.length} />
        </Suspense>
      )}
    </section>
  );
}

async function ResultSummary({
  topicSlug,
  total,
}: {
  topicSlug: TopicSlug;
  total: number;
}) {
  const progress = await getProgress();
  const forTopic = progress.filter((e) => e.topicSlug === topicSlug);
  const correct = forTopic.filter((e) => e.correct).length;

  if (forTopic.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-[color:var(--muted)]">
          Пока ни одного ответа. Пройди квиз сначала.
        </p>
        <Link
          href={`/app/quiz/${topicSlug}`}
          className="rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)]"
        >
          Начать квиз
        </Link>
      </div>
    );
  }

  const ratio = Math.round((correct / forTopic.length) * 100);

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-6">
        <p className="text-sm text-[color:var(--muted)]">
          Правильных ответов
        </p>
        <p className="mt-2 text-4xl font-semibold tracking-tight">
          {correct} из {forTopic.length}
          <span className="ml-3 text-base font-normal text-[color:var(--muted)]">
            ({ratio}%)
          </span>
        </p>
        {forTopic.length < total ? (
          <p className="mt-2 text-xs text-[color:var(--muted)]">
            Отвечено {forTopic.length} из {total} вопросов темы.
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <form action={restartQuizAction}>
          <input type="hidden" name="topicSlug" value={topicSlug} />
          <button
            type="submit"
            className="rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)]"
          >
            Пройти заново
          </button>
        </form>
        <Link
          href="/app/dashboard"
          className="rounded-md border border-[color:var(--border)] px-4 py-2 text-sm hover:bg-[color:var(--card)]"
        >
          К дашборду
        </Link>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <div className="h-4 w-24 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="h-8 w-64 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="h-32 animate-pulse rounded-xl bg-[color:var(--border)]" />
    </section>
  );
}

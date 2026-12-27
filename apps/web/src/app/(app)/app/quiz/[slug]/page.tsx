import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTopicSlugs, getTopicBySlug } from "@/content/topics";
import type { TopicSlug } from "@/content/topic.types";
import type { Question } from "@/content/question.types";
import { getQuestionsByTopic } from "@/lib/questions";
import {
  getCursor,
  getLastAnswer,
  getProgress,
} from "@/lib/progress";
import { QuizRunner } from "./QuizRunner";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getAllTopicSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) return { title: "Квиз не найден" };
  return {
    title: `Квиз · ${topic.title}`,
    description: `Проверь знания по теме ${topic.title}.`,
  };
}

// Страница целиком — под Suspense: await params в Next 16 cacheComponents считается
// dynamic URL-чтением и требует явной границы.
export default function QuizPage(props: PageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuizPageContent params={props.params} />
    </Suspense>
  );
}

async function QuizPageContent({ params }: PageProps) {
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
        Квиз · {topic.title}
      </h1>

      {questions.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[color:var(--border)] p-6 text-sm text-[color:var(--muted)]">
          По этой теме пока нет вопросов. Это нормально для MVP — наполним
          контент дальше.
        </p>
      ) : (
        <Suspense fallback={<QuizSkeleton />}>
          <QuizStage topicSlug={topic.slug} questions={questions} />
        </Suspense>
      )}
    </section>
  );
}

async function QuizStage({
  topicSlug,
  questions,
}: {
  topicSlug: TopicSlug;
  questions: readonly Question[];
}) {
  const [cursor, lastAnswer, progress] = await Promise.all([
    getCursor(topicSlug),
    getLastAnswer(topicSlug),
    getProgress(),
  ]);

  // Если кто-то зашёл на квиз после прохождения (cursor за пределами) —
  // показываем inline-экран, а не redirect из Suspense (см. advanceQuizAction).
  if (cursor >= questions.length) {
    return <CompletedBanner topicSlug={topicSlug} total={questions.length} />;
  }

  const question = questions[cursor];
  const answeredCount = progress.filter(
    (e) => e.topicSlug === topicSlug,
  ).length;

  return (
    <QuizRunner
      key={question.id}
      question={question}
      topicSlug={topicSlug}
      index={cursor}
      total={questions.length}
      answeredCount={answeredCount}
      lastAnswer={
        lastAnswer && lastAnswer.questionId === question.id ? lastAnswer : null
      }
    />
  );
}

function CompletedBanner({
  topicSlug,
  total,
}: {
  topicSlug: TopicSlug;
  total: number;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-6">
      <p className="text-sm text-[color:var(--muted)]">
        Ты уже прошёл все {total} вопрос(ов) по этой теме.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/app/quiz/${topicSlug}/result`}
          className="rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)]"
        >
          К результату →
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
      <QuizSkeleton />
    </section>
  );
}

function QuizSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-4 w-32 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="h-6 w-full animate-pulse rounded bg-[color:var(--border)]" />
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-lg bg-[color:var(--border)]"
          />
        ))}
      </div>
    </div>
  );
}

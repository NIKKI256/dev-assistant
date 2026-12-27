import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTopicSlugs, getTopicBySlug } from "@/content/topics";
import { getQuestionsByTopic } from "@/lib/questions";

export async function generateStaticParams() {
  return getAllTopicSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) return { title: "Тема не найдена" };

  return {
    title: topic.title,
    description: topic.description,
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) notFound();

  const questions = await getQuestionsByTopic(topic.slug);
  const questionsCount = questions.length;

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/topics"
        className="mb-6 inline-flex text-sm text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
      >
        ← К каталогу
      </Link>

      <header className="flex items-center gap-4">
        <Image
          src={`/topics/${topic.iconFile}`}
          alt=""
          width={56}
          height={56}
          className="h-14 w-14 rounded-full"
          priority
        />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {topic.title}
        </h1>
      </header>

      <p className="mt-6 text-lg text-[color:var(--muted)]">
        {topic.description}
      </p>

      <section className="mt-10 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-6">
        <h2 className="text-base font-medium text-[color:var(--foreground)]">
          Квиз по теме
        </h2>
        {questionsCount > 0 ? (
          <>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              {questionsCount} вопрос
              {questionsCount % 10 === 1 && questionsCount % 100 !== 11
                ? ""
                : questionsCount % 10 >= 2 &&
                    questionsCount % 10 <= 4 &&
                    (questionsCount % 100 < 10 || questionsCount % 100 >= 20)
                  ? "а"
                  : "ов"}{" "}
              с вариантами. Прогресс сохраняется в cookie.
            </p>
            <Link
              href={`/app/quiz/${topic.slug}`}
              className="mt-4 inline-flex rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)]"
            >
              Начать квиз →
            </Link>
          </>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Вопросов по этой теме пока нет. Это ожидаемо для MVP Фазы 1.
          </p>
        )}
      </section>
    </article>
  );
}

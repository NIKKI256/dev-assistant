import type { Metadata } from "next";
import Link from "next/link";
import { getAllArticles } from "@/lib/learn";
import { getTopicBySlug } from "@/content/topics";

export const metadata: Metadata = {
  title: "Теория",
  description:
    "Короткие статьи по темам фронтенд-собеседований: React, TypeScript, Next.js и ещё.",
};

export default async function LearnIndexPage() {
  const articles = await getAllArticles();

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-10 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Теория
        </h1>
        <p className="text-[color:var(--muted)]">
          Короткие разборы по темам. Читается за 5 минут, вопросы на собесе — в
          конце каждой.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {articles.map(({ slug, metadata: meta }) => {
          const topic = getTopicBySlug(meta.topicSlug);
          return (
            <li key={slug}>
              <Link
                href={`/learn/${slug}`}
                className="flex flex-col gap-1 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5 transition-colors hover:border-[color:var(--foreground)]"
              >
                <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  <span>{topic?.title ?? meta.topicSlug}</span>
                  <span>·</span>
                  <time dateTime={meta.updatedAt}>{meta.updatedAt}</time>
                </div>
                <h2 className="text-lg font-semibold tracking-tight">
                  {meta.title}
                </h2>
                <p className="text-sm text-[color:var(--muted)]">
                  {meta.description}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

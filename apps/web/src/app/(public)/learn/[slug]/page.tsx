import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEARN_SLUGS, isArticleSlug } from "@/content/learn";
import { getArticle, getArticleMeta } from "@/lib/learn";
import { getTopicBySlug } from "@/content/topics";

export async function generateStaticParams() {
  return LEARN_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isArticleSlug(slug)) return { title: "Статья не найдена" };

  const meta = await getArticleMeta(slug);
  return {
    title: meta.title,
    description: meta.description,
  };
}

export default async function LearnArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isArticleSlug(slug)) notFound();

  const { metadata: meta, rendered } = await getArticle(slug);
  const topic = getTopicBySlug(meta.topicSlug);

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/learn"
        className="mb-6 inline-flex text-sm text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
      >
        ← К списку статей
      </Link>

      <header className="flex flex-col gap-2 border-b border-[color:var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[color:var(--muted)]">
          <span>{topic?.title ?? meta.topicSlug}</span>
          <span>·</span>
          <time dateTime={meta.updatedAt}>{meta.updatedAt}</time>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {meta.title}
        </h1>
        <p className="text-base text-[color:var(--muted)]">
          {meta.description}
        </p>
      </header>

      <div className="mt-8">{rendered}</div>
    </article>
  );
}

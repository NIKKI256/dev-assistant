import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTopicSlugs, getTopicBySlug } from "@/content/topics";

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

      <section className="mt-10 rounded-xl border border-dashed border-[color:var(--border)] p-6 text-sm text-[color:var(--muted)]">
        <h2 className="text-base font-medium text-[color:var(--foreground)]">
          Вопросы по теме
        </h2>
        <p className="mt-2">
          Появятся в Эпике 4 (квиз). Пока здесь плейсхолдер — это нормально для
          MVP Фазы 1.
        </p>
      </section>
    </article>
  );
}

import type { Metadata } from "next";
import { getAllTopics } from "@/content/topics";
import { TopicCard } from "@/components/topic-card";

export const metadata: Metadata = {
  title: "Темы",
  description:
    "Каталог тем для подготовки к фронтенд-собеседованиям: React, TypeScript, Next.js и ещё.",
};

export default function TopicsPage() {
  const topics = getAllTopics();

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <header className="mb-10 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Темы
        </h1>
        <p className="text-[color:var(--muted)]">
          Каждая тема — это теория, набор квиз-вопросов и живое AI-интервью.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <TopicCard key={topic.slug} topic={topic} />
        ))}
      </div>
    </section>
  );
}

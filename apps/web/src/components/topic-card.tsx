import Image from "next/image";
import Link from "next/link";
import type { Topic } from "@/content/topic.types";

export function TopicCard({ topic }: { topic: Topic }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5 transition-colors hover:border-[color:var(--foreground)]"
    >
      <div className="flex items-center gap-3">
        <Image
          src={`/topics/${topic.iconFile}`}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-full"
        />
        <h2 className="text-lg font-semibold tracking-tight">{topic.title}</h2>
      </div>
      <p className="text-sm text-[color:var(--muted)]">{topic.description}</p>
      <span className="mt-auto text-xs uppercase tracking-wide text-[color:var(--muted)]">
        {topic.questionsCount > 0
          ? `${topic.questionsCount} вопросов`
          : "Вопросы появятся позже"}
      </span>
    </Link>
  );
}

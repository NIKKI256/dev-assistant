import Link from "next/link";

export default function TopicNotFound() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">
        Такой темы нет
      </h1>
      <p className="mt-3 text-[color:var(--muted)]">
        Возможно, ссылка устарела или в URL опечатка.
      </p>
      <Link
        href="/topics"
        className="mt-8 inline-flex h-11 items-center rounded-full border border-[color:var(--border)] px-5 text-sm font-medium hover:bg-[color:var(--card)]"
      >
        Вернуться к каталогу
      </Link>
    </section>
  );
}

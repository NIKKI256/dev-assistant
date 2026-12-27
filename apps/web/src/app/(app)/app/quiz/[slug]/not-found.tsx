import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">
        Квиз не найден
      </h1>
      <p className="text-[color:var(--muted)]">
        Такой темы нет. Вернись в каталог и выбери другую.
      </p>
      <Link
        href="/topics"
        className="rounded-md border border-[color:var(--border)] px-4 py-2 text-sm hover:bg-[color:var(--card)]"
      >
        ← К каталогу тем
      </Link>
    </section>
  );
}

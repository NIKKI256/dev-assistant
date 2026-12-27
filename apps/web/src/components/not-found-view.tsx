import Link from "next/link";

type NotFoundViewProps = {
  title: string;
  description?: string;
  backHref: string;
  backLabel: string;
};

export function NotFoundView({
  title,
  description = "Возможно, ссылка устарела или в URL опечатка.",
  backHref,
  backLabel,
}: NotFoundViewProps) {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-[color:var(--muted)]">{description}</p>
      <Link
        href={backHref}
        className="mt-8 inline-flex h-11 items-center rounded-full border border-[color:var(--border)] px-5 text-sm font-medium hover:bg-[color:var(--card)]"
      >
        {backLabel}
      </Link>
    </section>
  );
}

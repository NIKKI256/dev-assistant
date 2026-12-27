export default function Loading() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <div className="h-4 w-24 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="h-8 w-64 animate-pulse rounded bg-[color:var(--border)]" />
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
    </section>
  );
}

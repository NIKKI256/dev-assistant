export default function LearnArticleLoading() {
  return (
    <section
      className="mx-auto max-w-3xl px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-4 w-32 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-6 h-4 w-40 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-3 h-9 w-3/4 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-3 h-5 w-full animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-10 space-y-3">
        <div className="h-4 w-full animate-pulse rounded bg-[color:var(--border)]" />
        <div className="h-4 w-11/12 animate-pulse rounded bg-[color:var(--border)]" />
        <div className="h-4 w-10/12 animate-pulse rounded bg-[color:var(--border)]" />
      </div>
    </section>
  );
}

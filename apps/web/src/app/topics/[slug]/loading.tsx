export default function TopicLoading() {
  return (
    <section
      className="mx-auto max-w-3xl px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-4 w-24 animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-6 flex items-center gap-4">
        <div className="h-14 w-14 animate-pulse rounded-full bg-[color:var(--border)]" />
        <div className="h-9 w-56 animate-pulse rounded bg-[color:var(--border)]" />
      </div>
      <div className="mt-6 h-5 w-full animate-pulse rounded bg-[color:var(--border)]" />
      <div className="mt-2 h-5 w-5/6 animate-pulse rounded bg-[color:var(--border)]" />
    </section>
  );
}

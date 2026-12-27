import { Skeleton } from "@/components/skeleton";

export default function LearnArticleLoading() {
  return (
    <section
      className="mx-auto max-w-3xl px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-6 h-4 w-40" />
      <Skeleton className="mt-3 h-9 w-3/4" />
      <Skeleton className="mt-3 h-5 w-full" />
      <div className="mt-10 space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-10/12" />
      </div>
    </section>
  );
}

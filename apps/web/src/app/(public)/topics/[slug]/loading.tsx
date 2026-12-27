import { Skeleton } from "@/components/skeleton";

export default function TopicLoading() {
  return (
    <section
      className="mx-auto max-w-3xl px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <Skeleton className="h-4 w-24" />
      <div className="mt-6 flex items-center gap-4">
        <Skeleton className="h-14 w-14 rounded-full" />
        <Skeleton className="h-9 w-56" />
      </div>
      <Skeleton className="mt-6 h-5 w-full" />
      <Skeleton className="mt-2 h-5 w-5/6" />
    </section>
  );
}

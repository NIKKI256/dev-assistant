import { Skeleton } from "@/components/skeleton";

export default function DashboardLoading() {
  return (
    <section
      className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <header className="flex flex-col gap-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-72" />
      </header>

      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-40 rounded-xl" />
    </section>
  );
}

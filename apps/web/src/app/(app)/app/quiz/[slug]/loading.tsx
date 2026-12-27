import { Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-6 w-full" />
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 rounded-lg" />
        ))}
      </div>
    </section>
  );
}

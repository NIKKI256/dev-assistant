"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import type { SearchResponse } from "@/app/api/questions/search/route";

async function fetchSearch(q: string, signal: AbortSignal): Promise<SearchResponse> {
  const params = new URLSearchParams({ q });
  const res = await fetch(`/api/questions/search?${params.toString()}`, {
    signal,
  });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}

export function SearchBox() {
  const [query, setQuery] = useState("");
  const debouncedQ = useDebouncedValue(query, 250);
  const trimmed = debouncedQ.trim();

  const { data, isFetching, isError } = useQuery({
    queryKey: ["questions/search", trimmed],
    queryFn: ({ signal }) => fetchSearch(trimmed, signal),
    enabled: trimmed.length > 0,
  });

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Например, StrictMode, satisfies, use cache…"
        autoFocus
        className="h-11 rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] px-4 text-sm outline-none focus:border-[color:var(--foreground)]"
      />

      <SearchStatus
        query={query}
        trimmed={trimmed}
        isFetching={isFetching}
        isError={isError}
        itemCount={data?.items.length}
      />

      {data && data.items.length > 0 && (
        <ul className="flex flex-col gap-2">
          {data.items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/topics/${item.topicSlug}`}
                className="block rounded-lg border border-[color:var(--border)] p-3 transition-colors hover:bg-[color:var(--card)]"
              >
                <div className="text-xs uppercase tracking-wide text-[color:var(--muted)]">
                  {item.topicSlug}
                </div>
                <div className="mt-1 text-sm">{item.prompt}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchStatus({
  query,
  trimmed,
  isFetching,
  isError,
  itemCount,
}: {
  query: string;
  trimmed: string;
  isFetching: boolean;
  isError: boolean;
  itemCount: number | undefined;
}) {
  const baseClass = "text-xs text-[color:var(--muted)]";

  if (query.length === 0) {
    return <p className={baseClass}>Начни печатать, чтобы искать по базе вопросов.</p>;
  }
  if (trimmed.length === 0) {
    return <p className={baseClass}>Введи непустой запрос.</p>;
  }
  if (isError) {
    return (
      <p className="text-xs text-red-500">Не удалось выполнить запрос. Попробуй ещё раз.</p>
    );
  }
  if (isFetching) {
    return <p className={baseClass}>Ищем…</p>;
  }
  if (itemCount === 0) {
    return <p className={baseClass}>Ничего не нашли по «{trimmed}».</p>;
  }
  return null;
}

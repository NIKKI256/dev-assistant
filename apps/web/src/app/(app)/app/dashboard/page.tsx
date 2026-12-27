import { Suspense } from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { BlockErrorBoundary } from "./_components/block-error-boundary";
import {
  ProgressWidget,
  ProgressWidgetSkeleton,
} from "./_components/progress-widget";
import {
  RecommendedTopic,
  RecommendedTopicSkeleton,
} from "./_components/recommended-topic";
import {
  RecentAnswers,
  RecentAnswersSkeleton,
} from "./_components/recent-answers";

export const metadata: Metadata = {
  title: "Дашборд",
  description: "Твой прогресс, рекомендации и последние ответы.",
};

// Каждый блок — своя async-RSC под собственным Suspense и собственным
// client-side ErrorBoundary. Это даёт две вещи сразу:
// 1. Streaming: shell уходит клиенту моментально, блоки доезжают независимо
//    по мере готовности своего await.
// 2. Изоляция падений: ошибка в одном блоке ловится своим boundary и не
//    роняет остальные. Segment-level error.tsx поймал бы всю страницу целиком.
export default function DashboardPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Дашборд</h1>
        <Suspense
          fallback={
            <p className="text-[color:var(--muted)]">Загружаем профиль…</p>
          }
        >
          <Greeting />
        </Suspense>
      </header>

      <BlockErrorBoundary title="Твой прогресс">
        <Suspense fallback={<ProgressWidgetSkeleton />}>
          <ProgressWidget />
        </Suspense>
      </BlockErrorBoundary>

      <BlockErrorBoundary title="Рекомендованная тема">
        <Suspense fallback={<RecommendedTopicSkeleton />}>
          <RecommendedTopic />
        </Suspense>
      </BlockErrorBoundary>

      <BlockErrorBoundary title="Последние пройденные вопросы">
        <Suspense fallback={<RecentAnswersSkeleton />}>
          <RecentAnswers />
        </Suspense>
      </BlockErrorBoundary>
    </section>
  );
}

async function Greeting() {
  const name = await getCurrentUser();
  return (
    <p className="text-[color:var(--muted)]">
      Привет, {name ?? "гость"}. Ниже — три независимых блока, которые
      стримятся по отдельности.
    </p>
  );
}

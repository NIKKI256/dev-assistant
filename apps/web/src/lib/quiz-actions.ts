"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  isQuestionOptionId,
  type QuestionOptionId,
} from "@/content/question.types";
import type { TopicSlug } from "@/content/topic.types";
import { getAllTopicSlugs } from "@/content/topics";
import { getQuestionById } from "./questions";
import {
  clearLastAnswer,
  recordAnswer,
  setCursor,
  setLastAnswer,
} from "./progress";

export type SubmitAnswerState =
  | null
  | {
      readonly kind: "result";
      readonly questionId: string;
      readonly selectedOptionId: QuestionOptionId;
      readonly correctOptionId: QuestionOptionId;
      readonly status: "correct" | "wrong";
    }
  | { readonly kind: "error"; readonly message: string };

function parseTopicSlug(value: FormDataEntryValue | null): TopicSlug | null {
  if (typeof value !== "string") return null;
  const slugs = getAllTopicSlugs() as readonly string[];
  return slugs.includes(value) ? (value as TopicSlug) : null;
}

export async function submitAnswerAction(
  _prev: SubmitAnswerState,
  formData: FormData,
): Promise<SubmitAnswerState> {
  const questionId = formData.get("questionId");
  const selectedRaw = formData.get("selectedOptionId");
  const topicSlug = parseTopicSlug(formData.get("topicSlug"));

  if (
    typeof questionId !== "string" ||
    !isQuestionOptionId(selectedRaw) ||
    !topicSlug
  ) {
    return { kind: "error", message: "Некорректный ответ" };
  }

  const question = await getQuestionById(questionId);
  if (!question || question.topicSlug !== topicSlug) {
    return { kind: "error", message: "Вопрос не найден" };
  }

  const selectedOptionId = selectedRaw;
  const correct = selectedOptionId === question.correctOptionId;

  await recordAnswer({
    topicSlug,
    questionId,
    correct,
  });
  await setLastAnswer(topicSlug, {
    questionId,
    selectedOptionId,
    correctOptionId: question.correctOptionId,
    status: correct ? "correct" : "wrong",
  });

  // В Next 16.5 revalidateTag требует профиль: expire:0 = немедленная инвалидация
  // + client refresh (как updateTag). Это важно, чтобы дашборд увидел прогресс без F5.
  revalidateTag("progress", { expire: 0 });
  revalidatePath("/app/dashboard");

  return {
    kind: "result",
    questionId,
    selectedOptionId,
    correctOptionId: question.correctOptionId,
    status: correct ? "correct" : "wrong",
  };
}

export async function advanceQuizAction(formData: FormData): Promise<void> {
  const topicSlug = parseTopicSlug(formData.get("topicSlug"));
  const rawIndex = formData.get("nextIndex");
  const nextIndex = typeof rawIndex === "string" ? Number(rawIndex) : NaN;
  const rawTotal = formData.get("total");
  const total = typeof rawTotal === "string" ? Number(rawTotal) : NaN;

  if (!topicSlug || !Number.isFinite(nextIndex) || nextIndex < 0) return;

  await setCursor(topicSlug, nextIndex);
  await clearLastAnswer(topicSlug);

  // Редирект на result делаем ИЗ server action, а не из async-RSC под Suspense —
  // иначе Turbopack dev падает с 'cannot have a negative time stamp' на perf-метрике.
  if (Number.isFinite(total) && nextIndex >= total) {
    redirect(`/app/quiz/${topicSlug}/result`);
  }

  revalidatePath(`/app/quiz/${topicSlug}`);
}

export async function restartQuizAction(formData: FormData): Promise<void> {
  const topicSlug = parseTopicSlug(formData.get("topicSlug"));
  if (!topicSlug) return;

  await setCursor(topicSlug, 0);
  await clearLastAnswer(topicSlug);
  revalidatePath(`/app/quiz/${topicSlug}`);
  redirect(`/app/quiz/${topicSlug}`);
}

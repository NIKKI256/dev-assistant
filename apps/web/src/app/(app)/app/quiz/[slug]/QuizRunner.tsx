"use client";

import Link from "next/link";
import { useActionState, useOptimistic, useState } from "react";
import { useFormStatus } from "react-dom";
import type {
  Question,
  QuestionOption,
  QuestionOptionId,
} from "@/content/question.types";
import type { TopicSlug } from "@/content/topic.types";
import {
  advanceQuizAction,
  submitAnswerAction,
  type SubmitAnswerState,
} from "@/lib/quiz-actions";
import type { LastAnswer } from "@/lib/progress";

type Props = {
  question: Question;
  topicSlug: TopicSlug;
  index: number;
  total: number;
  answeredCount: number;
  lastAnswer: LastAnswer | null;
};

type ResolvedResult = {
  selectedOptionId: QuestionOptionId;
  correctOptionId: QuestionOptionId;
  status: "correct" | "wrong";
};

/**
 * Решение: состояние квиза (cursor, last answer, progress) живёт в cookie, а не в Zustand.
 * Причина: cookie читается на сервере — RSC и Server Action работают с одним источником,
 * прогресс переживает F5 и отражается на дашборде через revalidatePath('/app/dashboard').
 * localStorage не подходит: он недоступен на сервере, пришлось бы дожидаться гидрации,
 * а дашборд должен рендерить прогресс сразу в первом RSC-ответе.
 *
 * Обёртка `submitWithOptimistic` вокруг submitAnswerAction нужна, чтобы увеличить
 * оптимистичный счётчик ОТВЕТОВ внутри транзакции useActionState — именно тогда
 * useOptimistic удерживает значение до резолва action. Трейд-офф: строгая PE
 * (POST формы без JS) здесь ослаблена — form.action указывает на client-функцию.
 * submitAnswerAction остаётся module-level и импортируемым, так что при желании
 * восстановить PE можно, передав его в useActionState напрямую.
 */
export function QuizRunner({
  question,
  topicSlug,
  index,
  total,
  answeredCount,
  lastAnswer,
}: Props) {
  const [optimisticAnswered, bumpAnswered] = useOptimistic(
    answeredCount,
    (n: number) => n + 1,
  );

  const [state, formAction] = useActionState<SubmitAnswerState, FormData>(
    async (prev, formData) => {
      bumpAnswered(0);
      return submitAnswerAction(prev, formData);
    },
    null,
  );

  const [selected, setSelected] = useState<QuestionOptionId | null>(null);

  const result = resolveResult(state, lastAnswer, question.id);

  if (result) {
    return (
      <ResultView
        question={question}
        result={result}
        topicSlug={topicSlug}
        index={index}
        total={total}
      />
    );
  }

  const errorMessage =
    state && state.kind === "error" ? state.message : null;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between text-sm text-[color:var(--muted)]">
        <span>
          Вопрос {index + 1} из {total}
        </span>
        <span>
          Ответов: {optimisticAnswered} / {total}
        </span>
      </header>

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="questionId" value={question.id} />
        <input type="hidden" name="topicSlug" value={topicSlug} />

        <h2 className="text-xl font-medium leading-snug">{question.prompt}</h2>

        <ul className="flex flex-col gap-2">
          {question.options.map((opt) => (
            <OptionRow
              key={opt.id}
              option={opt}
              selected={selected === opt.id}
              onSelect={() => setSelected(opt.id)}
            />
          ))}
        </ul>

        {errorMessage ? (
          <p className="text-sm text-red-600">{errorMessage}</p>
        ) : null}

        <SubmitButton disabled={selected === null} />
      </form>
    </div>
  );
}

function OptionRow({
  option,
  selected,
  onSelect,
}: {
  option: QuestionOption;
  selected: boolean;
  onSelect: () => void;
}) {
  const base =
    "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition";
  const border = selected
    ? "border-[color:var(--foreground)] bg-[color:var(--card)]"
    : "border-[color:var(--border)] hover:bg-[color:var(--card)]";

  return (
    <li>
      <label className={`${base} ${border}`}>
        <input
          type="radio"
          name="selectedOptionId"
          value={option.id}
          checked={selected}
          onChange={onSelect}
          required
          className="mt-1"
        />
        <span className="flex-1">{option.label}</span>
      </label>
    </li>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="self-start rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)] transition disabled:opacity-50"
    >
      {pending ? "Проверяем…" : "Ответить"}
    </button>
  );
}

function ResultView({
  question,
  result,
  topicSlug,
  index,
  total,
}: {
  question: Question;
  result: ResolvedResult;
  topicSlug: TopicSlug;
  index: number;
  total: number;
}) {
  const isLast = index + 1 >= total;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between text-sm text-[color:var(--muted)]">
        <span>
          Вопрос {index + 1} из {total}
        </span>
        <span
          className={
            result.status === "correct" ? "text-green-700" : "text-red-700"
          }
        >
          {result.status === "correct" ? "Верно" : "Неверно"}
        </span>
      </header>

      <h2 className="text-xl font-medium leading-snug">{question.prompt}</h2>

      <ul className="flex flex-col gap-2">
        {question.options.map((opt) => (
          <li
            key={opt.id}
            className={`flex items-start gap-3 rounded-lg border p-3 ${rowStyles(
              opt.id,
              result,
            )}`}
          >
            <span className="mt-0.5 w-5 shrink-0 font-mono text-xs uppercase">
              {opt.id}
            </span>
            <span className="flex-1">{opt.label}</span>
          </li>
        ))}
      </ul>

      {question.explanation ? (
        <p className="rounded-lg bg-[color:var(--card)] p-4 text-sm text-[color:var(--muted)]">
          {question.explanation}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <form action={advanceQuizAction}>
          <input type="hidden" name="topicSlug" value={topicSlug} />
          <input type="hidden" name="nextIndex" value={index + 1} />
          <input type="hidden" name="total" value={total} />
          <button
            type="submit"
            className="rounded-md bg-[color:var(--foreground)] px-4 py-2 text-sm font-medium text-[color:var(--background)]"
          >
            {isLast ? "Завершить квиз →" : "Следующий вопрос →"}
          </button>
        </form>
        <Link
          href={`/topics/${topicSlug}`}
          className="rounded-md border border-[color:var(--border)] px-4 py-2 text-sm text-[color:var(--muted)] hover:text-[color:var(--foreground)]"
        >
          К теме
        </Link>
      </div>
    </div>
  );
}

function rowStyles(
  optionId: QuestionOptionId,
  result: ResolvedResult,
): string {
  if (optionId === result.correctOptionId) {
    return "border-green-600 bg-green-50 dark:bg-green-950/30";
  }
  if (optionId === result.selectedOptionId) {
    return "border-red-600 bg-red-50 dark:bg-red-950/30";
  }
  return "border-[color:var(--border)] opacity-70";
}

function resolveResult(
  state: SubmitAnswerState,
  lastAnswer: LastAnswer | null,
  questionId: string,
): ResolvedResult | null {
  if (
    state &&
    state.kind === "result" &&
    state.questionId === questionId
  ) {
    return {
      selectedOptionId: state.selectedOptionId,
      correctOptionId: state.correctOptionId,
      status: state.status,
    };
  }
  if (lastAnswer && lastAnswer.questionId === questionId) {
    return {
      selectedOptionId: lastAnswer.selectedOptionId,
      correctOptionId: lastAnswer.correctOptionId,
      status: lastAnswer.status,
    };
  }
  return null;
}

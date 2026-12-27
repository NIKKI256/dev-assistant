import type { TopicSlug } from "./topic.types";

export type QuestionOptionId = "a" | "b" | "c" | "d";

export const QUESTION_OPTION_IDS: readonly QuestionOptionId[] = [
  "a",
  "b",
  "c",
  "d",
];

export function isQuestionOptionId(value: unknown): value is QuestionOptionId {
  return (
    typeof value === "string" &&
    (QUESTION_OPTION_IDS as readonly string[]).includes(value)
  );
}

export type QuestionOption = {
  readonly id: QuestionOptionId;
  readonly label: string;
};

export type Question = {
  readonly id: string;
  readonly topicSlug: TopicSlug;
  readonly prompt: string;
  readonly options: readonly QuestionOption[];
  readonly correctOptionId: QuestionOptionId;
  readonly explanation?: string;
};

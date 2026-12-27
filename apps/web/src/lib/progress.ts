import { cookies } from "next/headers";
import type { QuestionOptionId } from "@/content/question.types";
import type { TopicSlug } from "@/content/topic.types";

export const PROGRESS_COOKIE = "quiz_progress";
export const CURSOR_COOKIE = "quiz_cursor";
export const LAST_ANSWER_COOKIE = "quiz_last_answer";

export type ProgressEntry = {
  readonly topicSlug: TopicSlug;
  readonly questionId: string;
  readonly correct: boolean;
  readonly answeredAt: number;
};

export type LastAnswer = {
  readonly questionId: string;
  readonly selectedOptionId: QuestionOptionId;
  readonly correctOptionId: QuestionOptionId;
  readonly status: "correct" | "wrong";
};

type CursorMap = Partial<Record<TopicSlug, number>>;
type LastAnswerMap = Partial<Record<TopicSlug, LastAnswer>>;

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

function readJSON<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    return (parsed as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function getProgress(): Promise<readonly ProgressEntry[]> {
  const store = await cookies();
  const data = readJSON<ProgressEntry[]>(
    store.get(PROGRESS_COOKIE)?.value,
    [],
  );
  return Array.isArray(data) ? data : [];
}

export async function recordAnswer(
  entry: Omit<ProgressEntry, "answeredAt">,
): Promise<void> {
  const store = await cookies();
  const existing = await getProgress();
  const filtered = existing.filter((e) => e.questionId !== entry.questionId);
  const next: ProgressEntry[] = [
    ...filtered,
    { ...entry, answeredAt: Date.now() },
  ];
  store.set(
    PROGRESS_COOKIE,
    encodeURIComponent(JSON.stringify(next)),
    COOKIE_OPTIONS,
  );
}

export async function getCursor(topicSlug: TopicSlug): Promise<number> {
  const store = await cookies();
  const map = readJSON<CursorMap>(store.get(CURSOR_COOKIE)?.value, {});
  return map[topicSlug] ?? 0;
}

export async function setCursor(
  topicSlug: TopicSlug,
  index: number,
): Promise<void> {
  const store = await cookies();
  const map = readJSON<CursorMap>(store.get(CURSOR_COOKIE)?.value, {});
  const next = { ...map, [topicSlug]: index };
  store.set(
    CURSOR_COOKIE,
    encodeURIComponent(JSON.stringify(next)),
    COOKIE_OPTIONS,
  );
}

export async function getLastAnswer(
  topicSlug: TopicSlug,
): Promise<LastAnswer | null> {
  const store = await cookies();
  const map = readJSON<LastAnswerMap>(
    store.get(LAST_ANSWER_COOKIE)?.value,
    {},
  );
  return map[topicSlug] ?? null;
}

export async function setLastAnswer(
  topicSlug: TopicSlug,
  answer: LastAnswer,
): Promise<void> {
  const store = await cookies();
  const map = readJSON<LastAnswerMap>(
    store.get(LAST_ANSWER_COOKIE)?.value,
    {},
  );
  const next = { ...map, [topicSlug]: answer };
  store.set(
    LAST_ANSWER_COOKIE,
    encodeURIComponent(JSON.stringify(next)),
    COOKIE_OPTIONS,
  );
}

export async function clearLastAnswer(topicSlug: TopicSlug): Promise<void> {
  const store = await cookies();
  const map = readJSON<LastAnswerMap>(
    store.get(LAST_ANSWER_COOKIE)?.value,
    {},
  );
  if (!(topicSlug in map)) return;
  const next = { ...map };
  delete next[topicSlug];
  store.set(
    LAST_ANSWER_COOKIE,
    encodeURIComponent(JSON.stringify(next)),
    COOKIE_OPTIONS,
  );
}

export type TopicStats = {
  readonly correct: number;
  readonly total: number;
};

export function aggregateByTopic(
  progress: readonly ProgressEntry[],
): Map<TopicSlug, TopicStats> {
  const map = new Map<TopicSlug, TopicStats>();
  for (const entry of progress) {
    const current = map.get(entry.topicSlug) ?? { correct: 0, total: 0 };
    map.set(entry.topicSlug, {
      correct: current.correct + (entry.correct ? 1 : 0),
      total: current.total + 1,
    });
  }
  return map;
}

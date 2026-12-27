import { cacheLife, cacheTag } from "next/cache";
import type { Question } from "@/content/question.types";
import type { TopicSlug } from "@/content/topic.types";
import {
  getAllQuestions as getAllQuestionsRaw,
  getQuestionById as getQuestionByIdRaw,
  getQuestionsByTopic as getQuestionsByTopicRaw,
} from "@/content/questions";

export async function getQuestionsByTopic(
  topicSlug: TopicSlug,
): Promise<readonly Question[]> {
  "use cache";
  cacheLife("max");
  cacheTag("questions", `questions:${topicSlug}`);
  return getQuestionsByTopicRaw(topicSlug);
}

export async function getQuestionById(
  id: string,
): Promise<Question | undefined> {
  "use cache";
  cacheLife("max");
  cacheTag("questions");
  return getQuestionByIdRaw(id);
}

export async function getAllQuestionsCached(): Promise<readonly Question[]> {
  "use cache";
  cacheLife("max");
  cacheTag("questions");
  return getAllQuestionsRaw();
}

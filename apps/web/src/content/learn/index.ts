import type { TopicSlug } from "@/content/topic.types";

export type ArticleSlug =
  | "react-rendering"
  | "typescript-generics"
  | "nextjs-cache-model";

export type ArticleMetadata = {
  readonly title: string;
  readonly description: string;
  readonly topicSlug: TopicSlug;
  readonly updatedAt: string;
};

export const LEARN_SLUGS: readonly ArticleSlug[] = [
  "react-rendering",
  "typescript-generics",
  "nextjs-cache-model",
];

export function isArticleSlug(value: string): value is ArticleSlug {
  return (LEARN_SLUGS as readonly string[]).includes(value);
}

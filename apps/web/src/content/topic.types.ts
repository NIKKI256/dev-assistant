export type TopicSlug =
  | "react"
  | "typescript"
  | "nextjs"
  | "css"
  | "js-core"
  | "browser-network"
  | "architecture";

export type Topic = {
  readonly slug: TopicSlug;
  readonly title: string;
  readonly description: string;
  readonly iconFile: string;
  readonly questionsCount: number;
};

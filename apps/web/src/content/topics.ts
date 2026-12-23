import type { Topic, TopicSlug } from "./topic.types";

const TOPICS: readonly Topic[] = [
  {
    slug: "react",
    title: "React",
    description:
      "Хуки, рендер, reconciliation, Server Components, Suspense и всё, что спрашивают про React 19.",
    iconFile: "react.svg",
    questionsCount: 0,
  },
  {
    slug: "typescript",
    title: "TypeScript",
    description:
      "Система типов, дженерики, условные и mapped-типы, вывод, границы strict-режима.",
    iconFile: "typescript.svg",
    questionsCount: 0,
  },
  {
    slug: "nextjs",
    title: "Next.js",
    description:
      "App Router, рендер-модели, кэш, Server Actions, Route Handlers, streaming — всё по Next 16.",
    iconFile: "nextjs.svg",
    questionsCount: 0,
  },
  {
    slug: "css",
    title: "CSS и вёрстка",
    description:
      "Flex, Grid, каскад, специфичность, доступность, адаптив, современные фичи CSS.",
    iconFile: "css.svg",
    questionsCount: 0,
  },
  {
    slug: "js-core",
    title: "JavaScript core",
    description:
      "Event loop, замыкания, прототипы, async/await, модули, типы приведения — язык без фреймворков.",
    iconFile: "js-core.svg",
    questionsCount: 0,
  },
  {
    slug: "browser-network",
    title: "Браузер и сеть",
    description:
      "HTTP, кэширование, CORS, cookies, SSE/WebSocket, рендер-пайплайн, security-основы.",
    iconFile: "browser-network.svg",
    questionsCount: 0,
  },
  {
    slug: "architecture",
    title: "Архитектура",
    description:
      "Слои, модули, границы контекстов, SOLID-лайт, работа с состоянием, проектирование API.",
    iconFile: "architecture.svg",
    questionsCount: 0,
  },
];

export function getAllTopics(): readonly Topic[] {
  return TOPICS;
}

export function getTopicBySlug(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export function getAllTopicSlugs(): readonly TopicSlug[] {
  return TOPICS.map((t) => t.slug);
}

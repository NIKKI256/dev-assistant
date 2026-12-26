import type { ReactElement } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  LEARN_SLUGS,
  type ArticleMetadata,
  type ArticleSlug,
} from "@/content/learn";

export type Article = {
  readonly slug: ArticleSlug;
  readonly metadata: ArticleMetadata;
  readonly rendered: ReactElement;
};

export type ArticleListItem = {
  readonly slug: ArticleSlug;
  readonly metadata: ArticleMetadata;
};

export async function getArticle(slug: ArticleSlug): Promise<Article> {
  "use cache";
  cacheLife("max");
  cacheTag("learn", `learn:${slug}`);

  console.log("[learn] loading mdx module", slug);
  const mod = await import(`@/content/learn/${slug}.mdx`);
  const Content = mod.default;
  return {
    slug,
    metadata: mod.metadata,
    rendered: <Content />,
  };
}

export async function getArticleMeta(
  slug: ArticleSlug,
): Promise<ArticleMetadata> {
  "use cache";
  cacheLife("max");
  cacheTag("learn", `learn:${slug}`);

  const mod = await import(`@/content/learn/${slug}.mdx`);
  return mod.metadata;
}

export async function getAllArticles(): Promise<readonly ArticleListItem[]> {
  "use cache";
  cacheLife("max");
  cacheTag("learn");

  console.log("[learn] loading metadata for all articles");
  const items = await Promise.all(
    LEARN_SLUGS.map(async (slug) => {
      const mod = await import(`@/content/learn/${slug}.mdx`);
      return { slug, metadata: mod.metadata as ArticleMetadata };
    }),
  );
  return items;
}

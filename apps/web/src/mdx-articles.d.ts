import type { ArticleMetadata } from "@/content/learn";

declare module "*.mdx" {
  export const metadata: ArticleMetadata;
}

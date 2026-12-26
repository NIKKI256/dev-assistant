import type { MDXComponents } from "mdx/types";
import { Callout } from "@/components/mdx/Callout";
import { CodeBlock } from "@/components/mdx/CodeBlock";

const components: MDXComponents = {
  h1: ({ children }) => (
    <h1 className="mt-10 scroll-mt-20 text-3xl font-semibold tracking-tight first:mt-0 sm:text-4xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-10 scroll-mt-20 text-2xl font-semibold tracking-tight">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 scroll-mt-20 text-xl font-semibold tracking-tight">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-base leading-7 text-[color:var(--foreground)]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-1 pl-6 text-base leading-7">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-1 pl-6 text-base leading-7">
      {children}
    </ol>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="underline underline-offset-4 hover:text-[color:var(--accent)]"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded bg-[color:var(--card)] px-1.5 py-0.5 font-mono text-[0.9em]">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-6 border-l-2 border-[color:var(--border)] pl-4 italic text-[color:var(--muted)]">
      {children}
    </blockquote>
  ),
  Callout,
  CodeBlock,
};

export function useMDXComponents(): MDXComponents {
  return components;
}

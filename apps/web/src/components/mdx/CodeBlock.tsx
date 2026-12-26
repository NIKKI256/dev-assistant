import type { ReactNode } from "react";

export function CodeBlock({
  language,
  filename,
  children,
}: {
  language?: string;
  filename?: string;
  children: ReactNode;
}) {
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-[color:var(--border)] bg-[color:var(--card)]">
      {(filename || language) && (
        <figcaption className="flex items-center justify-between border-b border-[color:var(--border)] px-4 py-2 text-xs text-[color:var(--muted)]">
          <span className="font-mono">{filename ?? ""}</span>
          {language && (
            <span className="uppercase tracking-wide">{language}</span>
          )}
        </figcaption>
      )}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-sm leading-relaxed">
        {children}
      </pre>
    </figure>
  );
}

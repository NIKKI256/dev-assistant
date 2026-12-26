import type { ReactNode } from "react";

type Variant = "info" | "warn" | "tip";

const VARIANT_STYLES: Record<
  Variant,
  { label: string; border: string; bg: string }
> = {
  info: {
    label: "Заметка",
    border: "border-sky-500/40",
    bg: "bg-sky-500/5",
  },
  warn: {
    label: "Осторожно",
    border: "border-amber-500/50",
    bg: "bg-amber-500/5",
  },
  tip: {
    label: "Подсказка",
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/5",
  },
};

export function Callout({
  variant = "info",
  title,
  children,
}: {
  variant?: Variant;
  title?: string;
  children: ReactNode;
}) {
  const style = VARIANT_STYLES[variant];
  return (
    <aside
      className={`my-6 rounded-lg border ${style.border} ${style.bg} px-4 py-3 text-sm`}
    >
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[color:var(--muted)]">
        {title ?? style.label}
      </p>
      <div className="[&>p]:m-0 [&>p+p]:mt-2">{children}</div>
    </aside>
  );
}

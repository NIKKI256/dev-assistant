"use client";

import { Component, type ReactNode } from "react";

type Props = {
  readonly title: string;
  readonly children: ReactNode;
};

type State = { readonly error: Error | null };

// Класс-компонент — единственный способ в React 19 поймать ошибку
// в собственных детях. react-error-boundary не тянем ради одного use case.
// Важно: client-граница оборачивает server children — JSX передаётся как prop,
// RSC-дерево всё равно рендерится на сервере, но его ошибки всплывают в этот boundary.
export class BlockErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("[dashboard block error]", this.props.title, error);
  }

  render() {
    if (this.state.error) {
      return (
        <article className="flex flex-col gap-2 rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] p-5">
          <h2 className="text-lg font-medium">{this.props.title}</h2>
          <p className="text-sm text-[color:var(--muted)]">
            Не удалось загрузить блок. Остальные секции по-прежнему доступны.
          </p>
        </article>
      );
    }
    return this.props.children;
  }
}

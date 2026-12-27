import { NotFoundView } from "@/components/not-found-view";

export default function RootNotFound() {
  return (
    <NotFoundView
      title="Страница не найдена"
      backHref="/"
      backLabel="На главную"
    />
  );
}

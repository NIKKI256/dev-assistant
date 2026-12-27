import { NotFoundView } from "@/components/not-found-view";

export default function LearnArticleNotFound() {
  return (
    <NotFoundView
      title="Такой статьи нет"
      backHref="/learn"
      backLabel="Вернуться к списку"
    />
  );
}

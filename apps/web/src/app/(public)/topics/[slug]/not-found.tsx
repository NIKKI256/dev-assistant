import { NotFoundView } from "@/components/not-found-view";

export default function TopicNotFound() {
  return (
    <NotFoundView
      title="Такой темы нет"
      backHref="/topics"
      backLabel="Вернуться к каталогу"
    />
  );
}

import { NotFoundView } from "@/components/not-found-view";

export default function QuizNotFound() {
  return (
    <NotFoundView
      title="Квиз не найден"
      description="Такой темы нет. Вернись в каталог и выбери другую."
      backHref="/topics"
      backLabel="← К каталогу тем"
    />
  );
}

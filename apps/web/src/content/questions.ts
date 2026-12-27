import type { Question } from "./question.types";
import type { TopicSlug } from "./topic.types";

const QUESTIONS: readonly Question[] = [
  {
    id: "react-1",
    topicSlug: "react",
    prompt: "Что делает React.StrictMode в dev-режиме?",
    options: [
      { id: "a", label: "Включает TypeScript-подобные проверки типов пропсов" },
      {
        id: "b",
        label:
          "Двойной вызов render и некоторых эффектов, чтобы подсветить компоненты с side-effect'ами в рендере",
      },
      { id: "c", label: "Автоматически оборачивает компоненты в React.memo" },
      {
        id: "d",
        label: "Включает Suspense на всех асинхронных операциях",
      },
    ],
    correctOptionId: "b",
    explanation:
      "StrictMode в dev дважды вызывает render и часть эффектов — это помогает ловить нечистый рендер и утечки в маунт/анмаунт.",
  },
  {
    id: "react-2",
    topicSlug: "react",
    prompt:
      "Чем ключево отличаются Server Components от Client Components в React 19 + Next 16?",
    options: [
      {
        id: "a",
        label: "Server Components нельзя использовать с Suspense",
      },
      {
        id: "b",
        label:
          "Client Components быстрее, потому что рендерятся на сервере в HTML",
      },
      {
        id: "c",
        label:
          "Server Components не отправляют свой JS в бандл и не имеют состояния/эффектов, но могут быть async",
      },
      {
        id: "d",
        label:
          "Server Components не могут импортировать Client Components",
      },
    ],
    correctOptionId: "c",
    explanation:
      "RSC не попадают в бандл и не имеют state/эффектов — их цель: читать данные на сервере и стримить разметку. Могут импортировать Client Components (обратное — нет).",
  },
  {
    id: "react-3",
    topicSlug: "react",
    prompt: "Для чего нужен useOptimistic?",
    options: [
      {
        id: "a",
        label:
          "Чтобы форма отправлялась только после подтверждения пользователем",
      },
      {
        id: "b",
        label:
          "Чтобы отрисовать 'ожидаемое' состояние до ответа сервера и откатить его, если action упадёт",
      },
      {
        id: "c",
        label: "Чтобы кэшировать результаты Server Actions в памяти",
      },
      {
        id: "d",
        label: "Это алиас для useState с отложенным обновлением",
      },
    ],
    correctOptionId: "b",
    explanation:
      "useOptimistic даёт временное 'как будто уже обновлено' значение на время pending-action и автоматически откатывает его на реальное состояние.",
  },
  {
    id: "react-4",
    topicSlug: "react",
    prompt:
      "Где должен находиться вызов useFormStatus, чтобы он вернул pending=true?",
    options: [
      { id: "a", label: "В родителе, который содержит <form>" },
      { id: "b", label: "В компоненте-потомке внутри <form>" },
      { id: "c", label: "В server component, обёрнутом в Suspense" },
      { id: "d", label: "В middleware/proxy" },
    ],
    correctOptionId: "b",
    explanation:
      "useFormStatus читает контекст родительского <form>, поэтому должен быть вызван в компоненте, который рендерится ВНУТРИ формы (например, кнопка Submit).",
  },
  {
    id: "ts-1",
    topicSlug: "typescript",
    prompt: "Что делает оператор satisfies?",
    options: [
      {
        id: "a",
        label:
          "Проверяет, что значение соответствует типу, но сохраняет его точный (narrow) тип",
      },
      {
        id: "b",
        label: "Приводит значение к типу, как as, только безопаснее",
      },
      {
        id: "c",
        label: "Включает strict-режим локально в выражении",
      },
      {
        id: "d",
        label: "Генерирует runtime-проверку типа",
      },
    ],
    correctOptionId: "a",
    explanation:
      "satisfies валидирует соответствие типу, но не расширяет тип значения до него — сохраняется литеральный/конкретный тип. В отличие от as и аннотации переменной.",
  },
  {
    id: "ts-2",
    topicSlug: "typescript",
    prompt:
      "Как получить тип возвращаемого значения функции fn без её вызова?",
    options: [
      { id: "a", label: "typeof fn()" },
      { id: "b", label: "ReturnType<typeof fn>" },
      { id: "c", label: "InstanceType<typeof fn>" },
      { id: "d", label: "Awaited<fn>" },
    ],
    correctOptionId: "b",
    explanation:
      "ReturnType<F> — встроенный утилитный тип. Для async-функций часто пишут Awaited<ReturnType<typeof fn>>.",
  },
  {
    id: "ts-3",
    topicSlug: "typescript",
    prompt:
      "В чём разница между unknown и any при присваивании?",
    options: [
      {
        id: "a",
        label: "Никакой: это синонимы",
      },
      {
        id: "b",
        label:
          "unknown можно присвоить чему угодно без каста; any — нельзя",
      },
      {
        id: "c",
        label:
          "any отключает проверки типов, unknown требует narrow'а перед использованием",
      },
      {
        id: "d",
        label: "unknown нельзя использовать в generic-параметрах",
      },
    ],
    correctOptionId: "c",
    explanation:
      "any = 'выключить тайпчек для этого значения'. unknown = 'тип неизвестен, сначала сузь (typeof, instanceof, zod и т.п.)'. Второе безопаснее.",
  },
  {
    id: "nextjs-1",
    topicSlug: "nextjs",
    prompt:
      "Что делает директива 'use cache' в Next 16 на функции?",
    options: [
      {
        id: "a",
        label: "Включает in-memory кэш только в dev-режиме",
      },
      {
        id: "b",
        label:
          "Помечает функцию как cacheable: результат кэшируется по сериализованным аргументам и инвалидируется по cacheTag / cacheLife",
      },
      {
        id: "c",
        label:
          "Помечает функцию как server-only — её нельзя вызвать из клиентского компонента",
      },
      {
        id: "d",
        label: "Включает только HTTP-кэш через Cache-Control",
      },
    ],
    correctOptionId: "b",
    explanation:
      "'use cache' — это маркер для рантайма Next. Аргументы и результат сериализуются, ключ кэша строится по модулю+аргументам, срок жизни определяет cacheLife, инвалидация — cacheTag + revalidateTag.",
  },
  {
    id: "nextjs-2",
    topicSlug: "nextjs",
    prompt:
      "Почему DoD по Server Actions требует module-level функцию, а не inline-колбек в <form action={…}>?",
    options: [
      {
        id: "a",
        label:
          "Inline-колбек запрещён линтером ESLint",
      },
      {
        id: "b",
        label:
          "Чтобы форма работала без JS: module-level action сериализуется в POST-эндпоинт, inline-колбек работает только после гидрации",
      },
      {
        id: "c",
        label:
          "Inline-колбеки теряют доступ к cookies()",
      },
      {
        id: "d",
        label:
          "Это требование TypeScript strict-режима",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Server Action в отдельном файле регистрируется как endpoint. <form action={importedAction}> работает как обычный HTML-POST до гидрации. Inline-функция внутри RSC сериализуется через React runtime и доступна только с JS.",
  },
];

export function getAllQuestions(): readonly Question[] {
  return QUESTIONS;
}

export function getQuestionsByTopic(
  topicSlug: TopicSlug,
): readonly Question[] {
  return QUESTIONS.filter((q) => q.topicSlug === topicSlug);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

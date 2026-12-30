# Продукт: AI-тренажёр для подготовки к собесам фронтендера

**Входит в:** Phase 1 → [roadmap-phase-2.md](./roadmap-phase-2.md) → [roadmap-phase-3.md](./roadmap-phase-3.md)

**Фаза 1 — Frontend MVP на Next.js 16**
**Owner:** dev (он же PO)
**Стек:** Next.js 16 (App Router, `cacheComponents: true`), React 19, TS strict, Tailwind v4, pnpm workspaces.
**Принцип фазы:** без бекенда и БД. Все данные — в файлах репозитория (MDX, TS-массивы). Состояние пользователя — в cookies. Всё, что потом уедет в API/БД, сейчас эмулируется внутри Next.

---

## Высокоуровневые цели фазы

1. Построить работающий MVP-продукт end-to-end: теория → квиз → AI-интервью → дашборд.
2. **Пройти в коде** все ключевые фичи Next.js 16 (список ниже, exit-критерий — каждая закрыта как минимум одной задачей).
3. Выйти на Фазу 2 с ясным списком того, что надо перенести в бек.

## Чек-лист фич Next, которые должны быть закрыты до перехода на бек

- [ ] App Router: layouts, nested layouts, route groups
- [ ] `loading.tsx`, `error.tsx`, `not-found.tsx`, `global-error.tsx`
- [ ] Metadata API (static + `generateMetadata`)
- [ ] `next/font`, `next/image`
- [ ] Server Components vs Client Components — осознанная граница
- [ ] `generateStaticParams`
- [ ] MDX в App Router
- [ ] `'use cache'`, `cacheLife`, `cacheTag`, `revalidateTag`, `revalidatePath`
- [ ] `cookies()`, `headers()` — чтение и запись
- [ ] `middleware.ts` с matcher
- [ ] Server Actions + `useActionState` + `useFormStatus` + `useOptimistic`
- [ ] `<Suspense>` + streaming RSC (несколько параллельных блоков)
- [ ] Route Handlers (`app/api/.../route.ts`)
- [ ] Streaming response из Route Handler (`ReadableStream`)
- [ ] Parallel routes (`@slot`, `default.tsx`)
- [ ] Intercepting routes (`(.)`, `(..)`)
- [ ] Клиентский слой данных: TanStack Query (для автокомплита)
- [ ] Zustand (клиентский UI-стейт для квиза)
- [ ] React Hook Form + Zod на одной форме

---

## Эпики и порядок поставки

### Эпик 1. Скелет и каталог тем

**Цель:** работающий лендинг + каталог тем на статичном рендере.

**Содержимое:**
- Лендинг `/` (hero, CTA).
- Каталог `/topics` — список тем, карточки.
- Детали темы `/topics/[slug]` — описание + превью списка вопросов.
- Root layout: шрифты через `next/font`, глобальные стили, header с навигацией.
- `not-found.tsx`, `loading.tsx` на уровне сегмента.
- Данные: `src/content/topics.ts` (TS-массив), типы — рядом.

**Фичи Next:** App Router, layouts, metadata (static), `next/font`, `next/image`, `not-found`, `loading`, `generateStaticParams` на `/topics/[slug]`.

**DoD:**
- Все 3 страницы открываются.
- `/topics/[slug]` статически генерируется — в билде видны готовые HTML по слагам.
- Лайтхаус зелёный на `/` без донастроек (это про font/image).
- Пустое и ошибочное состояния покрыты (`not-found`, `error`).

---

### Эпик 2. Теория в MDX

**Цель:** раздел теории по темам, читается с диска, кэшируется.

**Содержимое:**
- `/learn` — индекс статей.
- `/learn/[slug]` — статья в MDX с кастомными компонентами (Callout, CodeBlock).
- Статьи лежат в `src/content/learn/*.mdx`.
- `generateMetadata` достаёт title/description из frontmatter.
- Чтение MDX обёрнуто в функцию с `'use cache'` + `cacheTag('learn')`.

**Фичи Next:** MDX, `generateStaticParams` + `generateMetadata`, `'use cache'`, `cacheLife`, `cacheTag`.

**DoD:**
- Минимум 3 MDX-статьи с кастомными MDX-компонентами.
- В dev-режиме повторный заход на статью не читает файл второй раз (проверить логом).
- Сборка производит статические HTML под каждую статью.

---

### Эпик 3. Фейковая авторизация + защищённые роуты

**Цель:** иметь понятие "залогинен / нет" без БД.

**Содержимое:**
- `/login` — простая форма (имя), Server Action кладёт `user_name` в cookie.
- `middleware.ts` — редиректит неавторизованных с `/app/*` на `/login`.
- Route groups: `(public)` для `/`, `/topics`, `/learn`; `(app)` для защищённого.
- `/logout` — Server Action, удаляет cookie.
- Хедер читает `cookies()` на сервере, показывает имя или кнопку "Войти".

**Фичи Next:** `middleware.ts` + matcher, route groups, `cookies()` на чтение/запись, первый Server Action.

**DoD:**
- Переход на `/app/dashboard` без cookie → редирект на `/login`.
- Middleware не ломает статические ассеты и `_next/*`.
- Логаут реально чистит cookie и возвращает на главную.

---

### Эпик 4. Квиз (режим с вариантами)

**Цель:** пройти квиз по выбранной теме, увидеть результат.

**Содержимое:**
- `/quiz/[slug]` — старт квиза, показывает вопрос за вопросом.
- Один вопрос за раз, `useActionState` для отправки ответа.
- Состояние "текущий вопрос / ответы" — Zustand на клиенте (или cookie, выбрать осознанно и обосновать в коде в комменте — это рефлексия).
- `useOptimistic` — мгновенно подсвечиваем выбранный вариант, пока Server Action ещё летит.
- `useFormStatus` — спиннер на кнопке submit.
- Прогресс по теме (счётчик правильных/всего) — в cookie, обновляется Server Action'ом.
- Экран результата + `revalidateTag('progress')`.

**Фичи Next:** Server Actions (module-level, не inline), `useActionState`, `useFormStatus`, `useOptimistic`, `revalidateTag`.

**DoD:**
- Квиз проходится от первого до последнего вопроса.
- При отключённом JS форма всё равно submit'ит ответ (прогрессивный enhancement — это проверка, что Action не инлайн-колбек).
- После завершения дашборд видит обновлённый прогресс без F5.

---

### Эпик 5. Дашборд со стримингом

**Цель:** главная страница зоны `(app)` со стримящимися блоками.

**Содержимое:**
- `/app/dashboard` — 3 независимых секции:
  1. "Твой прогресс" — читает cookie-прогресс.
  2. "Рекомендованная тема" — медленный расчёт (искусственный `await sleep`).
  3. "Последние пройденные вопросы" — тоже с задержкой.
- Каждый блок — своя async-компонента в своём `<Suspense fallback>`.
- Отдельный `loading.tsx` на уровне `/app/dashboard` для shell.

**Фичи Next:** `<Suspense>` с async RSC, streaming, implicit `loading.tsx` boundary, partial prefetching.

**DoD:**
- В Network видно chunked response: shell приходит раньше, блоки доезжают независимо.
- Падение одного блока не роняет остальные (у каждого свой error boundary).

---

### Эпик 6. Поиск вопросов (Route Handler + TanStack Query)

**Цель:** клиентский автокомплит по базе вопросов.

**Содержимое:**
- `/search` — страница с input'ом.
- `app/api/questions/search/route.ts` — Route Handler, принимает `?q=`.
- На клиенте — компонент с `useQuery` (TanStack Query), дебаунс 250 мс.
- `QueryClientProvider` на уровне root layout, но в клиентском wrapper.

**Фичи Next:** Route Handlers (`GET`), Web Request/Response, граница клиент/сервер для сторонних клиентских провайдеров.

**DoD:**
- Автокомплит работает, запросы дедуплицируются (TanStack).
- Handler возвращает корректный JSON, обрабатывает пустой `q`.
- В комментарии рядом с Handler — одна строчка: "почему не Server Action". Это артефакт обучения.

---

### Эпик 7. AI-интервьюер (streaming)

**Цель:** Claude задаёт вопросы, пользователь отвечает текстом, ответ Claude стримится в UI.

**Содержимое:**
- `/interview/[slug]` — страница чата.
- `app/api/interview/route.ts` — Route Handler, возвращает `ReadableStream` с SSE или raw chunks.
- На клиенте — компонент, читает stream через `fetch` + `ReadableStream.getReader()`.
- История диалога — Zustand, сохранение в cookie (сжатое) — опционально.
- Prompt caching в Anthropic SDK (системный промпт закэширован).

**Фичи Next:** streaming response из Route Handler, `ReadableStream`, граница client/server для AI вызовов.

**AI-слой:** минимальный — просто вопрос-ответ без tool use и без RAG. Это задел для Фазы 3.

**DoD:**
- Ответ Claude стримится токенами, а не одним блоком.
- Нет утечки API-ключа на клиент (ключ только в Route Handler).
- Prompt caching включён — видно по `usage.cache_read_input_tokens` в логе.

---

### Эпик 8. Parallel + Intercepting routes

**Цель:** модалка превью вопроса поверх списка.

**Содержимое:**
- В `/topics/[slug]` клик на вопрос:
  - **По прямой ссылке** `/questions/[id]` — полная страница.
  - **Через soft navigation** — модалка поверх `/topics/[slug]` (intercepting).
- Parallel slot `@modal` в layout `(app)`.

**Фичи Next:** parallel routes, intercepting routes, `default.tsx`, soft vs hard navigation.

**DoD:**
- Клик в списке → модалка, URL меняется на `/questions/[id]`.
- F5 на этом URL → полноценная страница, а не модалка.
- Back/forward работает корректно, `default.tsx` на месте.

---

### Эпик 9. Форма создания вопроса (admin-эрзац)

**Цель:** закрыть React Hook Form + Zod + сложная Server Action с валидацией.

**Содержимое:**
- `/app/admin/questions/new` — форма (title, body, type, options…).
- RHF + Zod resolver.
- Server Action принимает `FormData`, валидирует тем же Zod-схемой (shared между клиентом и сервером).
- При успехе — `revalidatePath('/topics/[slug]')` и редирект.
- "Сохранение" — в JSON-файл на диск (это намеренно костыль, чтобы в Фазе 2 это стало insert в БД).

**Фичи Next:** Server Action с `FormData`, Zod shared schema, `revalidatePath`, редирект из Action.

**DoD:**
- Валидация работает и на клиенте, и на сервере, одной и той же схемой.
- Ошибки сервера красиво прокидываются обратно в форму через `useActionState`.

---

### Эпик 10. Чистка кэша и рефакторинг

**Цель:** осознанно разложить кэш по всей аппе.

**Содержимое:**
- Все серверные чтения (топики, статьи, вопросы) обёрнуты в `'use cache'`-функции с осмысленными `cacheTag` (`topics`, `learn`, `questions`, `progress`).
- Каждый Server Action в коде заканчивается `revalidateTag` на релевантный тег.
- Документ `apps/web/CACHE.md` (10-15 строк) — какой тег когда инвалидируется. Это артефакт для собеса.
- Добавлены `cacheLife` пресеты под разные зоны (теория — `max`, прогресс — `seconds`).

**Фичи Next:** полный цикл `'use cache'` + `cacheLife` + `cacheTag` + `revalidateTag`, осознанная модель кэша Next 16.

**DoD:**
- Нет ни одного прямого чтения файлов/данных из страницы — только через cached-функции.
- При мутации прогресса дашборд обновляется, но страница списка тем — нет (теги разные).
- `CACHE.md` объясняет, почему.

---

## Exit-критерии Фазы 1 (готов идти на бек)

Можно переходить на Фазу 2 **только** когда:

1. Чек-лист фич Next (в начале документа) закрыт полностью.
2. Все 10 эпиков завершены со своим DoD.
3. Пройден self-check собеса: по каждому пункту чек-листа могу за 2 минуты объяснить "что это, когда применять, какие подводные камни" без подглядок.
4. `CACHE.md` написан и честно объясняет модель кэша.
5. В коде нет `TODO: вынести в бек` без привязки к конкретному эпику Фазы 2 (это становится входным бэклогом Фазы 2).

## Что переедет в Фазу 2 (входной бэклог бекенда)

Для PO-наглядности — список того, что в Фазе 1 работает как костыль и переедет:

- Чтение топиков/статей/вопросов из файлов → Fastify + Drizzle + Postgres.
- Прогресс в cookie → таблица `attempts` + `answers` + `progress` в БД.
- Фейковая auth через cookie → Auth.js v5 или собственный JWT через Fastify.
- Сохранение нового вопроса в JSON-файл → `INSERT INTO questions` через Fastify.
- Route Handler `/api/questions/search` → эндпоинт Fastify, Next ходит через fetch.
- Route Handler `/api/interview` → Fastify + стриминг через Anthropic SDK.

## Что НЕ делаем в Фазе 1 (явные нет)

- Нет БД и ORM.
- Нет реальной auth, нет OAuth.
- Нет регистрации, нет восстановления пароля.
- Нет RAG, нет MCP, нет tool use (всё это Фаза 3).
- Нет мультипользовательских фич (комментарии, рейтинги).
- Нет деплоя в прод до конца Фазы 1 — локалка.

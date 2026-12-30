# Фаза 2 — Backend (Fastify + Drizzle + Postgres)

**Входит в:** [roadmap-phase-1.md](./roadmap-phase-1.md) → Phase 2 → [roadmap-phase-3.md](./roadmap-phase-3.md)
**Триггер старта:** выполнены exit-критерии Фазы 1.
**Принцип фазы:** переносим data layer из Next в отдельный Fastify-сервис. Next перестаёт ходить напрямую к данным через серверные функции и начинает ходить в `apps/api` через fetch/API-клиент.

---

## Высокоуровневые цели фазы

1. Поднять полноценный Fastify-сервис в `apps/api`.
2. Перевести все данные (темы, вопросы, пользователи, прогресс) из файлов/cookies в Postgres через Drizzle.
3. Сделать реальную авторизацию с БД.
4. Научиться грамотно разделять front и back: контракт, валидация, ошибки, auth.
5. Закрыть базовые production-грейд практики: логи, rate limit, миграции, тесты, env-конфиг.

## Чек-лист навыков, которые должны быть закрыты до Фазы 3

- [ ] Fastify: роутинг, плагины, hooks (`onRequest`, `preHandler`, `onError`)
- [ ] Fastify schemas (JSON Schema + Zod через `fastify-type-provider-zod`)
- [ ] Drizzle: schema, migrations (generate + migrate), relations, queries vs query builder
- [ ] Transactions в Drizzle
- [ ] Pino — структурированные логи, request id, log levels
- [ ] Postgres: индексы, EXPLAIN на пары реальных запросов, разница btree/hash/gin
- [ ] Auth.js v5 **или** свой JWT через Fastify (выбрать осознанно)
- [ ] Cookies vs Authorization header — когда что
- [ ] CORS и когда он нужен
- [ ] Rate limiting (`@fastify/rate-limit`)
- [ ] Валидация env через Zod на старте процесса
- [ ] Vitest + supertest/fastify.inject для API-тестов
- [ ] Миграции в CI/CD (запуск до старта приложения)
- [ ] Graceful shutdown (SIGTERM, закрытие пула коннектов)
- [ ] Типизированный API-клиент в `apps/web` (один источник правды для схем)

---

## Эпики

### Эпик 1. Скелет Fastify + конфиг

**Цель:** работающий `apps/api` с одним healthcheck.

**Содержимое:**
- `apps/api/src/server.ts` — создание инстанса, регистрация базовых плагинов.
- `apps/api/src/app.ts` — функция `buildApp()` без слушателя порта (нужна для тестов).
- `GET /health` — возвращает `{ status: 'ok' }`.
- Валидация env через Zod: `DATABASE_URL`, `PORT`, `NODE_ENV`, `JWT_SECRET`. Падаем на старте, если чего-то нет.
- Pino — pretty в dev, JSON в prod.
- `dotenv` / native Node `--env-file` для локалки.

**DoD:**
- `pnpm --filter api dev` поднимает сервер.
- `curl /health` → 200.
- Без обязательной env переменной процесс **не стартует**, и в логах видно какой именно не хватает.
- В логе каждого запроса есть `reqId`.

---

### Эпик 2. Drizzle schema + миграции

**Цель:** `packages/db` оживает, схема в БД применена.

**Содержимое:**
- `packages/db/src/schema.ts` — таблицы по MVP: `users`, `topics`, `questions`, `question_options`, `attempts`, `answers`, `progress` (см. первоначальный скетч в чате).
- `packages/db/drizzle.config.ts` — путь к схеме, dialect, out.
- `packages/db/src/client.ts` — создание Pool + `drizzle(pool, { schema })`.
- Миграции через `drizzle-kit generate` → применение через `drizzle-kit migrate` **или** собственный `migrate.ts` с `migrate()` из `drizzle-orm/node-postgres/migrator`.
- Package.json: `exports` для `./schema`, `./client`, `./types`.
- Скрипты в корневом package.json: `db:generate`, `db:migrate`, `db:studio`.

**DoD:**
- `pnpm db:generate` создаёт SQL-миграцию в `packages/db/drizzle/`.
- `pnpm db:migrate` применяет её к локальной БД.
- `pnpm db:studio` открывает Drizzle Studio и показывает таблицы.
- В одном из сервисов Fastify сделан пробный `SELECT 1 FROM topics` через импорт `@app/db`.

---

### Эпик 3. Seed — переносим контент из файлов в БД

**Цель:** всё, что в Фазе 1 лежало в `apps/web/src/content/*`, теперь в БД.

**Содержимое:**
- `packages/db/src/seed.ts` — скрипт, читает MDX/TS-массивы из Фазы 1 и `INSERT`'ит в таблицы.
- Идемпотентность: повторный запуск не создаёт дубли (ON CONFLICT DO NOTHING по slug/id).
- MDX-статьи — либо лежат в БД полным текстом (поле `content`), либо остаются в файлах, а в БД только метаданные. Выбор осознанный, записать в коде комментарий "почему так".
- Скрипт в корневом package.json: `db:seed`.

**DoD:**
- `pnpm db:reset && pnpm db:migrate && pnpm db:seed` поднимает БД из нуля до рабочего состояния за одну команду.
- Проверено: в `topics` ровно столько строк, сколько было в `topics.ts`.

---

### Эпик 4. Реальная авторизация

**Цель:** регистрация/логин/логаут через БД.

**Содержимое (выбор стратегии):**
- Вариант A — **Auth.js v5 в `apps/web`**, Fastify принимает JWT из Authorization header.
- Вариант B — **свой JWT в Fastify**: эндпоинты `/auth/register`, `/auth/login`, `/auth/me`; bcrypt/argon2 для паролей; Next хранит access token в HttpOnly cookie.

Рекомендую **B** — больше образовательной пользы, видишь всю кухню (хэширование, signing, exp, refresh). Auth.js заберёшь на реальной работе.

**Содержимое Варианта B:**
- Плагин `@fastify/jwt`.
- Hook `preHandler` на защищённых роутах: верифицирует JWT, кладёт `req.user`.
- Refresh token через отдельный эндпоинт `/auth/refresh`.
- argon2 (быстрее подобрать, но argon2id — современный стандарт) для `password_hash`.
- Миграция из фейковой cookie-auth Фазы 1: эндпоинты регистрации/логина; Next-форма логина теперь дёргает `/auth/login`.

**DoD:**
- Регистрация с одним и тем же email дважды → 409.
- Логин с неверным паролем → 401, время ответа не зависит от того, существует email или нет (timing-safe).
- JWT истекает по `exp`, Fastify это ловит.
- Ни один защищённый эндпоинт не отвечает без валидного токена.

---

### Эпик 5. Контракт API: Zod-схемы в shared пакете

**Цель:** один источник правды для схем запросов/ответов.

**Содержимое:**
- `packages/types/src/` — Zod-схемы:
  - `auth.ts` — login/register payloads.
  - `topics.ts`, `questions.ts`, `attempts.ts`, `answers.ts`.
- Fastify использует `fastify-type-provider-zod` — схемы идут в `schema` рута, валидируются автоматически, типы инферятся.
- `apps/web` импортирует те же схемы для форм (RHF + Zod resolver) и для парсинга ответов API.
- OpenAPI спец генерится из Zod (`@asteasolutions/zod-to-openapi` или через fastify-swagger).
- Swagger UI доступен на `/docs` только в dev.

**DoD:**
- Отправка некорректного тела на POST → 400 с осмысленной ошибкой валидации.
- Типы в `apps/web` для ответов API — те же, что в Fastify. Переименуешь поле — TS ругается в обоих приложениях.
- `/docs` открывается и показывает актуальный API.

---

### Эпик 6. CRUD тем и вопросов

**Цель:** все чтения из `apps/web` идут в API.

**Содержимое:**
- `GET /topics`, `GET /topics/:slug`.
- `GET /questions?topicId=&limit=&cursor=` — cursor-based пагинация (не offset).
- `POST /questions` (авторизованный, для формы Эпика 9 Фазы 1).
- `GET /questions/:id`.
- В `apps/web` — API-клиент (функции-обёртки с типами из `packages/types`).
- Все серверные чтения в Next теперь делают `fetch` в API. `'use cache'` + `cacheTag` остаются — просто кэшируется ответ API, а не вызов функции из БД.

**DoD:**
- Главная, /topics, /topics/[slug] работают из API, а не из файлов.
- Cursor-пагинация реально работает: ответ содержит `nextCursor`, он подхватывается на клиенте.
- `cacheTag('topics')` в Next инвалидируется после `POST /questions` (через `revalidateTag` в Server Action, который вызвал API).

---

### Эпик 7. Прогресс и результаты квиза

**Цель:** прогресс, который был в cookie, теперь живёт в БД.

**Содержимое:**
- `POST /attempts` — начать попытку (возвращает `attemptId`).
- `POST /attempts/:id/answers` — отправить ответ на вопрос.
- `POST /attempts/:id/finish` — завершить, посчитать score.
- `GET /me/progress` — агрегированный прогресс по темам.
- Транзакции: сохранение ответа + обновление `progress` одной транзакцией.
- Индекс на `(user_id, topic_id)` в `progress`, на `attempt_id` в `answers`.

**DoD:**
- Параллельные сохранения ответов на один `attempt_id` не приводят к несогласованному `progress` (проверить руками concurrent-тестом).
- Квиз из Фазы 1 проходится без F5 и без cookies, прогресс виден на дашборде.
- EXPLAIN на `GET /me/progress` показывает использование индекса.

---

### Эпик 8. Security hygiene

**Цель:** закрыть базовые дыры.

**Содержимое:**
- `@fastify/helmet` — security headers.
- `@fastify/cors` — явный whitelist origins (не `*`).
- `@fastify/rate-limit` — глобально 100 req/min, на `/auth/login` строже (5 req/min).
- Валидация размеров body (`bodyLimit`).
- Санитайзинг markdown/MDX на сохранении вопросов (`isomorphic-dompurify` или whitelisting через remark).
- `.env.example` в репе, настоящие `.env.*` в `.gitignore`.
- Проверка: ни один эндпоинт не отвечает без схемы запроса/ответа.

**DoD:**
- Rate limit реально срабатывает (6-й логин подряд → 429).
- CORS блокирует запрос с чужого origin.
- `pnpm audit` чистый (или объяснённые исключения).

---

### Эпик 9. Тесты API

**Цель:** вводим культуру тестов на бек.

**Содержимое:**
- Vitest как раннер.
- `app.inject()` (встроен в Fastify) — быстрые integration-тесты без порта.
- Тестовая БД: отдельная docker-compose services, миграции накатываются перед прогоном, truncate между тестами.
- Покрытие: auth flow целиком, happy path CRUD, негативные (401, 404, 409, 400 валидация), один тест транзакционной консистентности.
- CI (GitHub Actions) — отдельный job для тестов.

**DoD:**
- `pnpm --filter api test` проходит зелёным локально и в CI.
- Тесты не роняют БД разработчика (используют свою).
- Есть хотя бы один тест, который падал бы, если бы транзакция в Эпике 7 была написана через два отдельных запроса.

---

### Эпик 10. Deploy prep

**Цель:** проект готов к продовому деплою (но не обязательно задеплоен).

**Содержимое:**
- Dockerfile для `apps/api` (multi-stage, slim-образ, non-root user).
- `docker-compose.prod.yml` — api + postgres, для локального интеграционного прогона.
- Миграции применяются **до** старта сервера (`migrate.ts` запускается отдельным шагом в CI/Dockerfile, не в рантайме).
- Graceful shutdown: SIGTERM → stop accepting → wait for in-flight → close pool → exit.
- Healthcheck в Docker на `/health`.
- Variable для продового логирования без `pino-pretty`.
- Прод-хостинг: Postgres — Neon или Supabase, API — Fly.io, Railway или Render (на выбор, в зависимости от бюджета).

**DoD:**
- Локально поднимается `docker compose -f docker-compose.prod.yml up` и работает.
- Миграции применяются автоматически на старте в CI, не руками.
- При `kill -TERM` сервер не роняет активные запросы.

---

## Exit-критерии Фазы 2

Можно переходить на Фазу 3 **только** когда:

1. Чек-лист навыков (сверху) закрыт полностью.
2. Все 10 эпиков завершены со своим DoD.
3. В `apps/web` нет ни одного прямого обращения к файлам контента или к БД — только через API.
4. Self-check собеса (middle/senior Node): объясняю Pool + prepared statements + transactions + индексы + N+1 без подглядок.
5. Фронт (все экраны Фазы 1) работает поверх API и не регрессирует.

## Что переедет в Фазу 3

- История диалогов AI-интервью (сейчас в Zustand/cookie, станет таблицей `interview_sessions` + `messages`).
- Профиль пользователя: в БД появятся поля для personalization (слабые темы, целевая роль).
- Подготовка pgvector-расширения в Postgres (миграция `CREATE EXTENSION vector`).

## Что НЕ делаем в Фазе 2 (явные нет)

- Нет RAG, нет MCP, нет tool use.
- Нет мультитенантности, нет ролей кроме user/admin.
- Нет микросервисов — одна Fastify-апа.
- Нет GraphQL — только REST с OpenAPI.
- Нет WebSockets (пока).

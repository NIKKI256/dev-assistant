# Структура проекта

Монорепо на pnpm workspaces. Ниже — что где лежит и почему именно так.

## Дерево

```
next/
├── apps/
│   ├── web/                  # Next.js 16 — фронт (деплоим)
│   └── api/                  # Fastify — бек (Фаза 2, сейчас пусто)
├── packages/
│   ├── db/                   # Drizzle schema + клиент (Фаза 2)
│   ├── types/                # Общие Zod-схемы и типы
│   └── ui/                   # Shared React-компоненты (появится, когда будет 2-й consumer)
├── docs/                     # Проектные доки (roadmap, эта структура, CACHE.md и т.п.)
├── node_modules/             # pnpm symlinks на shared инструменты (eslint, ts, и т.д.)
├── pnpm-workspace.yaml       # Описание, какие папки — workspaces
├── pnpm-lock.yaml            # Один lock-файл на весь монорепо
├── package.json              # Корневой: скрипты для монорепо, dev-tooling
├── docker-compose.yml        # Локальный Postgres (пока не нужен, можно stop)
├── .nvmrc                    # Версия Node (22)
└── .gitignore
```

## Почему `apps/` vs `packages/`

Это стандартная convention монорепо (Turborepo, Nx, pnpm, Yarn — везде одинаково).

| Папка | Что внутри | Признак |
|-------|-----------|---------|
| `apps/` | **Деплоимые приложения** | Имеют свой `start`/`build`, запускаются end-to-end (Next-сайт, Fastify-сервер, CLI, мобилка) |
| `packages/` | **Переиспользуемые библиотеки** | Сами не запускаются, их импортируют apps или другие packages |

**Почему `packages/db` вынесен из `apps/web`:**
Если бы Drizzle schema жила внутри `apps/web/src/db/`, то на Фазе 2 Fastify (`apps/api`) не смог бы её импортировать — TypeScript и бандлеры не любят ходить "вверх" из одного проекта в другой. Вынося в `packages/*`, мы получаем независимый workspace-пакет, который любая app подключает как зависимость:

```json
// apps/web/package.json
"dependencies": {
  "@app/db": "workspace:*"
}
```

`workspace:*` — это ссылка на локальный пакет внутри монорепо. pnpm видит её и создаёт symlink вместо скачивания из npm.

## Почему `node_modules` и в корне, и в `apps/web`

Это **pnpm так работает намеренно**, а не бардак.

### Механика

1. Реальные файлы всех пакетов pnpm хранит **один раз** в глобальном store (`~/.local/share/pnpm/store`). Экономит гигабайты, когда разные проекты используют одну и ту же версию React.
2. В каждый workspace раскидываются **symlinks** на нужные пакеты:
   - `/next/node_modules/` — shared tooling, объявленный в корневом `package.json` (eslint, typescript, prettier, biome, turbo).
   - `/next/apps/web/node_modules/` — зависимости именно `web` (next, react, react-dom, tailwindcss).
   - `/next/apps/api/node_modules/` — зависимости `api` (когда появится Fastify, он окажется только здесь).

### Зачем разделение

- **Корень** — инструменты, которые должны быть **одной версии** на весь монорепо. TypeScript, линтер, форматтер. Чтобы `web` и `api` компилировались одним компилятором, с одинаковыми правилами линта.
- **Уровень app** — зависимости именно этого приложения. Это даёт **изоляцию**: `apps/web` физически не сможет случайно импортнуть `fastify` из `apps/api`, потому что fastify лежит в соседнем `node_modules`, которого `web` не видит.

### Почему это "порядок", а не "бардак"

Если бы все зависимости лежали только в корневом `node_modules` — любая app видела бы зависимости любой другой app. Это называется **phantom dependencies**: в `apps/web/package.json` fastify не объявлен, но импортируется — работает "случайно". Потом при разделении монорепо на отдельные репы всё взрывается. pnpm специально так не делает.

## Как читать `package.json` на разных уровнях

### Корневой `package.json`
- `"private": true` — никогда не публикуется в npm.
- `scripts` — скрипты уровня монорепо: `pnpm --filter web dev`, миграции БД, запуск всего разом.
- `devDependencies` (в будущем) — shared tooling: eslint, prettier, turbo.

### `apps/web/package.json`
- Имя: `web` (локальное, не публикуется).
- `dependencies` — только то, что реально нужно фронту в рантайме: `next`, `react`.
- `devDependencies` — то, что нужно только при сборке: `@types/react`, `tailwindcss`.
- Позже сюда добавятся workspace-ссылки: `"@app/db": "workspace:*"`, `"@app/types": "workspace:*"`.

### `packages/db/package.json` (появится на Фазе 2)
- Имя: `@app/db` — с namespace, чтобы не путать с публичными пакетами.
- `exports` — что именно пакет отдаёт наружу (обычно `./schema` и `./client`).
- `dependencies` — только то, что реально нужно самому пакету (`drizzle-orm`, `pg`).

## Куда что положить — правила большого пальца

- **Используется только в `web`?** → `apps/web/src/`, никаких packages.
- **Будет использоваться и в `web`, и в `api`?** → `packages/*`.
- **Это конфиг для всего репо?** → корень (`biome.json`, `turbo.json`, `tsconfig.base.json`).
- **Это утилита, которую ты бы опубликовал в npm, будь она чуть доработана?** → `packages/*`.

Правило: **не выделять shared, пока он не shared**. Пока один потребитель — держи код в `apps/web`. Миграция в `packages/` — минут 15, когда реально понадобится.

## Что делаем / не делаем на Фазе 1

См. `docs/roadmap-phase-1.md`.

Краткая выжимка по структуре:
- `packages/db` — **не трогаем**, БД на Фазе 2.
- `packages/types` — пока пуст, заполнится, когда появится первая shared Zod-схема (например, схема вопроса между формой создания и Server Action).
- `packages/ui` — не создаём, пока второй consumer не появился.
- Весь код на Фазе 1 живёт в `apps/web/src/`.

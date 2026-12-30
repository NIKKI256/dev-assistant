# Фаза 3 — AI-слой (Claude API + RAG + MCP + tool use)

**Входит в:** [roadmap-phase-1.md](./roadmap-phase-1.md) → [roadmap-phase-2.md](./roadmap-phase-2.md) → Phase 3
**Триггер старта:** выполнены exit-критерии Фазы 2.
**Принцип фазы:** превращаем "Claude стримит ответ" (минимум из Фазы 1/2) в полноценный AI-слой: качественная оценка, собственная база знаний через RAG, расширяемость через MCP и tool use. Весь AI-код живёт в `apps/api`, фронт только отображает.

---

## Высокоуровневые цели фазы

1. Понять и применить все ключевые возможности Claude API: prompt caching, tool use, extended thinking, batch, files, citations.
2. Построить RAG-пайплайн по собственным конспектам (эмбеддинги + pgvector).
3. Поднять свой MCP-сервер и подключить его к `apps/api` как источник вопросов/инструментов.
4. Внедрить eval-систему для оценки качества AI-ответов, а не "на глазок".
5. Контролировать стоимость и латентность: метрики, лимиты, кэширование.

## Чек-лист навыков, которые должны быть закрыты в фазе

- [ ] Anthropic SDK (TS): streaming, non-streaming, error handling, retries
- [ ] Prompt caching: cache_control на system + tools, cache hit rate в логах
- [ ] Tool use: описание tools, обработка `tool_use` блоков, многоходовый диалог
- [ ] Структурированные ответы через tool use (аналог OpenAI JSON mode)
- [ ] Extended thinking (с учётом стоимости)
- [ ] Batch API для офлайн-обработки (оценка эвалов)
- [ ] Эмбеддинги (Voyage AI или OpenAI, т.к. у Anthropic своих нет) + chunking стратегии
- [ ] pgvector: `vector` тип, `ivfflat` vs `hnsw` индексы, косинус vs L2
- [ ] Hybrid search (vector + BM25 / full-text)
- [ ] MCP: протокол, свой server (stdio и HTTP transport), подключение к SDK
- [ ] Prompt engineering: system prompt, few-shot, XML-tags структурирование
- [ ] Eval: offline-датасет + rubric + LLM-as-judge
- [ ] Cost tracking: pricing таблица, расход по endpoint'ам, алерты

---

## Эпики

### Эпик 1. Anthropic SDK + prompt caching

**Цель:** переводим "голый" AI-интервью из Фазы 1/2 на правильный API.

**Содержимое:**
- Выделенный модуль `apps/api/src/ai/client.ts` — инстанс Anthropic, retry policy, timeout, типы.
- Конфиг моделей через env: `CLAUDE_MODEL_MAIN=claude-opus-4-7`, `CLAUDE_MODEL_FAST=claude-haiku-4-5-20251001`, `CLAUDE_MODEL_SONNET=claude-sonnet-4-6`.
- Системный промпт интервьюера вынесен в отдельный файл, обёрнут `cache_control: { type: 'ephemeral' }`.
- Каждый call логирует `usage.cache_creation_input_tokens` и `cache_read_input_tokens`.

**DoD:**
- На втором запросе с тем же system prompt → `cache_read_input_tokens > 0` в логе.
- Длинный system prompt (минимум 2048 токенов для sonnet/opus, 1024 для haiku) реально попадает под кэш — иначе кэш не включается.
- Нет ни одного прямого `fetch(https://api.anthropic.com)` минуя SDK.

---

### Эпик 2. Tool use для оценки ответов

**Цель:** вместо текстового ответа "правильно/неправильно" — структурированная оценка через tool use.

**Содержимое:**
- Описан tool `evaluate_answer` с input_schema: `correctness` (0-1), `completeness` (0-1), `clarity` (0-1), `missing_points: string[]`, `follow_up_question: string`.
- Claude обязан вызвать его (`tool_choice: { type: 'tool', name: 'evaluate_answer' }`).
- Полученный JSON сохраняется в `answers.ai_verdict`.
- Это снимает необходимость парсить текст — ответ уже типизирован.

**DoD:**
- 100 ответов пользователя подряд → все получили структурированную оценку, ни одного падения на парсинге.
- Валидация Zod-схемой на выходе от Claude (защита от редких кейсов, когда модель вернула невалидный JSON в tool call).
- Клиент получает оценку в том же формате, что в БД.

---

### Эпик 3. Эмбеддинги + pgvector

**Цель:** инфраструктура для векторного поиска.

**Содержимое:**
- Миграция: `CREATE EXTENSION IF NOT EXISTS vector;` + таблица `chunks` (`id`, `source_id`, `source_type`, `content`, `embedding vector(1024)`, `metadata jsonb`, `tokens int`).
- Индекс: `hnsw` на `embedding` с косинусом.
- Выбор провайдера эмбеддингов:
  - **Voyage AI** (`voyage-3` или `voyage-3-large`) — рекомендуется Anthropic, 1024-dim.
  - Альтернатива: OpenAI `text-embedding-3-small/large`.
- Клиент: `apps/api/src/ai/embeddings.ts` с батчингом (одним запросом 100+ текстов).
- Стратегия chunking: markdown-aware (по заголовкам), overlap 20%, целевой размер 500-800 токенов.

**DoD:**
- `INSERT` 1000 чанков → поиск top-10 по запросу укладывается в <100ms на локальной БД.
- Повторная индексация того же документа **не дублирует** чанки (dedup по `source_id` + content hash).
- HNSW-индекс действительно используется (EXPLAIN покажет `Index Scan using chunks_embedding_idx`).

---

### Эпик 4. RAG по личным конспектам

**Цель:** AI-интервьюер цитирует **твои** конспекты, а не только свои знания.

**Содержимое:**
- Пользователь грузит `.md`/`.pdf`/`.txt` через `/me/notes` (API + страница в `apps/web`).
- Pipeline: upload → extract text → chunk → embed → store.
- В Claude-вызове интервьюера: retrieval top-5 чанков по вопросу + вшивание их в user message с XML-тегами:
  ```
  <user_notes>
    <chunk source="..." score="0.87">...</chunk>
  </user_notes>
  ```
- Citations API Claude (`citations: { enabled: true }`) — ответ будет содержать явные ссылки на источники.
- UI: при показе оценки — ссылки на кусочки конспекта, которые релевантны.

**DoD:**
- На вопрос по теме, где загружен конспект, Claude **цитирует именно его** (видно по `citations`).
- Hybrid search: пробуем vector-only vs vector + BM25 (можно через pg `tsvector`) — замерить precision@5 на эвал-датасете.
- Ingestion идемпотентна: повторная загрузка того же файла не создаёт новых чанков.

---

### Эпик 5. MCP-сервер как источник вопросов

**Цель:** собственный MCP-сервер, который `apps/api` подключает как tool-провайдер.

**Содержимое:**
- Отдельный workspace: `apps/mcp-questions`.
- MCP server с tools:
  - `search_questions(topic: string, difficulty?: string, limit?: int)` — читает из той же БД.
  - `get_question_by_id(id: string)` — полный текст + options + explanation.
  - `get_user_weak_topics(user_id: string)` — на основе `progress` возвращает темы, где пользователь часто ошибается.
- Transport: stdio для локалки, HTTP для прода.
- Fastify-сервис в `apps/api` поднимает MCP-клиент, список tools автоматически прокидывается в Claude-вызовы.

**Why отдельный MCP-сервер:** цель именно учебная — пройти протокол. В реальной архитектуре эти же tools можно было бы описать прямо в API-коде, но тогда ты не потрогаешь MCP.

**DoD:**
- `apps/api` при старте подключается к MCP-серверу, получает список tools, передаёт их Claude.
- Claude вызывает `get_user_weak_topics` без явного указания в промпте — выбирает его сам по описанию.
- MCP-сервер можно переподключить без перезапуска `apps/api` (reconnect logic).

---

### Эпик 6. AI-интервью с памятью

**Цель:** интервью — не одиночный Q&A, а многошаговый диалог с контекстом.

**Содержимое:**
- Таблица `interview_sessions` (`id`, `user_id`, `topic_id`, `status`, `started_at`, `finished_at`, `summary`).
- Таблица `messages` (`id`, `session_id`, `role`, `content jsonb`, `tokens`, `created_at`).
- История диалога идёт в messages массив Claude, старые сообщения **суммаризируются** при приближении к context limit.
- Prompt caching — весь prefix кэшируется, нарастает только последний message.
- "Follow-up" вопросы Claude выбирает динамически на основе того, что пользователь уже плохо ответил ранее в сессии.

**DoD:**
- Сессия на 20+ вопросов укладывается в токен-бюджет без обрезки истории (за счёт summarization).
- `cache_read_input_tokens` растёт с каждым вопросом сессии — видно работу prompt caching.
- Возврат к прерванной сессии продолжает с того же места.

---

### Эпик 7. Streaming + partial results

**Цель:** вернуть пользователю ощущение "живого" интервьюера.

**Содержимое:**
- API: `POST /interview/:sessionId/turn` — Server-Sent Events, стримит:
  - текст вопроса/follow-up по мере генерации;
  - полученный `tool_use` блок (когда модель дошла до оценки) — отдельным event'ом;
  - citations отдельным event'ом.
- Fastify + `@fastify/sse` или свой handler с `reply.raw`.
- Клиент: `EventSource` или `fetch`-stream + parser.
- Abort control: клиент может прервать поток, API корректно закрывает запрос к Claude.

**DoD:**
- Токены идут в UI по мере генерации, видно "печатание".
- Abort от клиента → в логах видно, что запрос к Anthropic закрыт, не висит.
- При ошибке в середине стрима клиент видит сообщение, а не тихий обрыв.

---

### Эпик 8. Eval-пайплайн

**Цель:** знать, что AI-оценка объективно работает, а не "вроде норм".

**Содержимое:**
- Датасет: 50-100 пар "вопрос + эталонный ответ + грейд (0-10)".
- Два прогона:
  1. Claude оценивает ответ → сравниваем с грейдом → считаем корреляцию (Spearman).
  2. LLM-as-judge: Claude-opus проверяет, насколько feedback полезен.
- Использование Batch API для прогона датасета оффлайн (дешевле в 2x).
- CI-джоб раз в неделю: прогон эвала, алерт если корреляция < threshold.
- Результаты в таблицу `evals` (`run_id`, `dataset_version`, `model`, `metric`, `value`, `created_at`).

**DoD:**
- Eval прогоняется одной командой `pnpm eval`.
- Есть базовая метрика, от которой отталкиваешься при смене промпта или модели.
- Поменял system prompt → прогнал eval → видно +/- к метрике.

---

### Эпик 9. Cost & latency tracking

**Цель:** знать сколько стоит каждый запрос и где узкие места.

**Содержимое:**
- Middleware в `apps/api/src/ai/`: после каждого Anthropic-вызова логирует `usage.input_tokens`, `output_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`, модель.
- Таблица `ai_calls` (`id`, `endpoint`, `model`, `tokens_in`, `tokens_out`, `cache_read`, `cache_create`, `cost_usd`, `latency_ms`, `user_id`, `created_at`).
- Расчёт `cost_usd` на лету по актуальной таблице цен (константа в коде).
- Дашборд `/admin/ai` (в `apps/web`) — суточный расход, p50/p95 latency, cache hit rate, breakdown по моделям.
- Soft-limit: на пользователя в сутки, после → fallback на haiku.

**DoD:**
- Открываю дашборд → вижу "сегодня потратил $X, p95 = Yms, cache hit rate = Z%".
- При достижении лимита — ответ продолжает приходить, но от haiku, с пометкой в UI.

---

### Эпик 10. Прод-деплой AI-слоя

**Цель:** стабильная работа AI-функций в проде.

**Содержимое:**
- Отдельные env-переменные: `ANTHROPIC_API_KEY`, `VOYAGE_API_KEY`, `MCP_SERVER_URL`.
- Секреты не логируются (middleware маскирует).
- Timeout'ы: 60s на не-streaming, 5 минут на streaming интервью.
- Retry: exponential backoff **только** на retryable ошибки (429, 5xx), не на 4xx.
- Circuit breaker на вызовы Anthropic — если 10 ошибок подряд, 1 минута "полураскрыт".
- Отдельный Postgres-replica для векторного поиска (если нагрузка пойдёт).

**DoD:**
- Rate limit от Anthropic (429) не роняет сервис — ретраится прозрачно.
- Прод не хранит ключи в коммитах.
- При полном падении Anthropic API сервис деградирует (возвращает "AI недоступен"), но не 500.

---

## Exit-критерии Фазы 3 (проект считается завершённым, как учебная цель)

1. Все 3 режима работают end-to-end: теория → квиз → AI-интервью с оценкой.
2. RAG по конспектам показывает citations, отличается от baseline (без RAG) на eval-метрике.
3. MCP-сервер реально используется, tools вызываются Claude автоматически.
4. Eval-пайплайн задокументирован, есть базовая метрика качества.
5. Cost-дашборд показывает реальные цифры, prompt caching работает (cache hit rate > 50%).
6. Готов объяснять на собесе: prompt caching, tool use, RAG trade-offs, vector index choice, MCP vs обычные tools.

## Что остаётся за рамками (возможные Фазы 4+)

- Multi-user проект (сейчас каждый пользователь — свой "островок"): шеринг наборов вопросов, рейтинги, комментарии.
- Fine-tuning / prompt tuning на своём датасете (Anthropic тут не даст, но можно через OpenRouter / локальные модели).
- Мобилка.
- Голосовое интервью (ASR + TTS).
- Monorepo CI/CD поверх Turborepo с кэшем сборок.

# rag-weaviate

Учебный RAG mini-product: **documents → chunking → Weaviate → retrieval → LLM answer**,
с минималистичным веб-интерфейсом на Next.js.

```
браузер ──► web (Next.js, :3000) ──► api (FastAPI, :8000) ──► Weaviate (:8080 / :50051)
```

## Быстрый старт на новой машине

Нужен только Docker (Docker Desktop на Windows/macOS).

```bash
git clone https://github.com/mihagraneniy/rag_study_project.git
cd rag_study_project
cp .env.example .env            # вписать OPENAI_API_KEY (пока не обязателен)
docker compose up -d --pull always
```

- UI — http://localhost:3000
- API (Swagger) — http://localhost:8000/docs
- Weaviate — http://localhost:8080/v1/meta

Обновиться до свежих образов после `git pull`: та же команда
`docker compose up -d --pull always`. Остановить: `docker compose down`
(с `-v` — ещё и удалить данные Weaviate).

> Образы берутся из GHCR: `ghcr.io/mihagraneniy/rag_study_project` (API) и
> `ghcr.io/mihagraneniy/rag_study_project-web` (UI). Если пакеты приватные,
> сначала `docker login ghcr.io` с Personal Access Token (scope `read:packages`).

## Разработка (всё в Docker)

На машине нужны только **Docker** (Docker Desktop на Windows/macOS) и редактор.
Python, Node.js и Weaviate живут в контейнерах.

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d --wait
```

- UI — http://localhost:3000 (hot reload при правках в `frontend/`)
- API — http://localhost:8000/docs (uvicorn перезапускается при правках в `rag/`, `main.py`)
- Weaviate — http://localhost:8080

Чтобы не писать `-f … -f …` каждый раз, задайте в терминале один раз:

```powershell
$env:COMPOSE_FILE = "docker-compose.yml,docker-compose.dev.yml"; $env:COMPOSE_PATH_SEPARATOR = ","
```

Дальше просто `docker compose …`:

| Что | Команда |
|---|---|
| поднять / пересобрать | `docker compose up --build -d --wait` |
| остановить | `docker compose down` |
| логи API | `docker compose logs -f api` |
| тесты | `docker compose run --rm --no-deps --entrypoint python api -m pytest -v` |
| линтер, как в CI | `docker compose run --rm --no-deps --entrypoint sh api -c "ruff check . && ruff format --check ."` |
| автоформат | `docker compose run --rm --no-deps --entrypoint sh api -c "ruff check --fix . && ruff format ."` |
| CLI | `docker compose run --rm api info` |
| shell в контейнере | `docker compose run --rm --no-deps --entrypoint bash api` |

В VS Code всё это есть в **Terminal → Run Task → «Dev: …»**, `Ctrl+Shift+B` — «Dev: up».

После изменения `requirements*.txt` — `docker compose up --build -d` (или задача «Dev: rebuild from scratch»).
После `git pull` с новыми npm-пакетами контейнер UI сам выполнит `npm ci` при старте.

## Структура

```
main.py                 CLI: info / healthcheck / serve
rag/
  api.py                FastAPI: GET /health, POST /ask
  config.py             настройки из env / .env (pydantic-settings)
  schemas.py            Document, Chunk, RetrievedChunk, RAGAnswer
  loader.py             день 1 — загрузка и очистка документов
  chunking.py           день 2 — чанки + overlap + метаданные
  embedder.py           embeddings (OpenAI-совместимый API)
  weaviate_store.py     подключение, коллекция, запись/поиск
  retriever.py          top-k semantic retrieval
  prompts.py            промпты для grounded answer
  rag_pipeline.py       сборка всего пайплайна
frontend/               Next.js: одна страница + прокси /api/* -> FastAPI
knowledge_base/         документы базы знаний (.txt, .md)
tests/
docker-compose.yml      весь стек из готовых образов GHCR
docker-compose.dev.yml  override для разработки: сборка из исходников, hot reload, тесты в контейнере
Dockerfile              образ API: цели dev (с pytest/ruff) и prod (по умолчанию)
.vscode/tasks.json      задачи «Dev: …» для VS Code
.github/workflows/ci.yml
```

## CI

`.github/workflows/ci.yml`:

1. **backend** — `ruff check`, `ruff format --check`, `pytest`.
2. **frontend** — `npm ci`, `npm run build` (с проверкой типов).
3. **docker** — сборка обоих образов, подъём всего стека через `docker compose up --wait`
   и smoke-тест через фронтенд: страница, `/api/health` (Weaviate виден), `/api/ask`.
4. На `push` в `main` и теги `v*` образы публикуются в GHCR с тегами
   `latest`, `sha-xxxxxxx`, `1.2.3`.

## План по дням

- [x] День 0 — каркас, Docker, CI, UI
- [ ] День 1 — загрузка и очистка документов
- [ ] День 2 — chunking
- [ ] День 3+ — embeddings, Weaviate, retrieval, LLM, обработка слабого контекста

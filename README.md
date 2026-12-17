# rag-weaviate

Учебный RAG mini-product: **documents → chunking → Weaviate → retrieval → LLM answer**.

## Структура

```
main.py                 CLI: info / healthcheck (дальше — ingest / ask)
rag/
  config.py             настройки из env / .env (pydantic-settings)
  schemas.py            Document, Chunk, RetrievedChunk, RAGAnswer
  loader.py             день 1 — загрузка и очистка документов
  chunking.py           день 2 — чанки + overlap + метаданные
  embedder.py           embeddings (OpenAI-совместимый API)
  weaviate_store.py     подключение, коллекция, запись/поиск
  retriever.py          top-k semantic retrieval
  prompts.py            промпты для grounded answer
  rag_pipeline.py       сборка всего пайплайна
knowledge_base/         документы базы знаний (.txt, .md)
tests/
docker-compose.yml      Weaviate (+ app в профиле `app`)
Dockerfile
.github/workflows/ci.yml
```

## Локальный запуск

```bash
python -m venv .venv && . .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                              # вписать OPENAI_API_KEY

docker compose up -d weaviate                     # Weaviate на :8080 / :50051
python main.py info
python main.py healthcheck
```

Приложение в контейнере:

```bash
docker compose --profile app run --rm --build app healthcheck
```

## CI

`.github/workflows/ci.yml`:

1. **test** — `ruff check`, `ruff format --check`, `pytest`.
2. **docker** — сборка образа, `docker run … info`, подъём Weaviate через compose
   и `healthcheck` из контейнера приложения против живого Weaviate.
3. На `push` в `main` и теги `v*` образ публикуется в GHCR:
   `ghcr.io/<owner>/<repo>:latest`, `:sha-xxxxxxx`, `:1.2.3`.

## План по дням

- [ ] День 1 — загрузка и очистка документов
- [ ] День 2 — chunking
- [ ] День 3+ — embeddings, Weaviate, retrieval, LLM, обработка слабого контекста

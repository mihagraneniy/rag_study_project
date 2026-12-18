# Две цели:
#   dev  — зависимости + dev-инструменты (pytest, ruff); код монтируется из папки проекта
#   prod — код запечён в образ (цель по умолчанию: её собирает CI и публикует в GHCR)

FROM python:3.12-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt \
 && useradd --create-home --uid 1000 app \
 && chown app /app
EXPOSE 8000
ENTRYPOINT ["python", "main.py"]

FROM base AS dev
COPY requirements-dev.txt .
RUN pip install -r requirements-dev.txt
USER app
CMD ["serve", "--reload"]

FROM base AS prod
COPY --chown=app rag/ rag/
COPY --chown=app main.py .
COPY --chown=app knowledge_base/ knowledge_base/
USER app
CMD ["serve"]

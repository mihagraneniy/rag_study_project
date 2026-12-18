FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY rag/ rag/
COPY main.py .
COPY knowledge_base/ knowledge_base/

RUN useradd --create-home --uid 1000 app && chown -R app /app
USER app

ENTRYPOINT ["python", "main.py"]
EXPOSE 8000
CMD ["serve"]

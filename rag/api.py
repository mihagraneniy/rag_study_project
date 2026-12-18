"""HTTP API поверх RAG-пайплайна. Его вызывает фронтенд (frontend/).

Пока пайплайн не реализован, /ask отвечает заглушкой с grounded=False.
"""

from fastapi import FastAPI
from pydantic import BaseModel, Field

from rag import __version__
from rag.config import get_settings
from rag.prompts import NO_CONTEXT_ANSWER
from rag.schemas import RAGAnswer

app = FastAPI(title="RAG on Weaviate", version=__version__)


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int | None = Field(default=None, ge=1, le=20)


class HealthResponse(BaseModel):
    status: str
    version: str
    weaviate: bool


@app.get("/health")
def health() -> HealthResponse:
    from rag.weaviate_store import healthcheck

    ok = healthcheck(get_settings())
    return HealthResponse(status="ok", version=__version__, weaviate=ok)


@app.post("/ask")
def ask(req: AskRequest) -> RAGAnswer:
    # TODO: заменить на RAGPipeline(...).answer(req.question)
    return RAGAnswer(
        question=req.question,
        answer=f"{NO_CONTEXT_ANSWER} (заглушка: пайплайн ещё не подключён)",
        sources=[],
        grounded=False,
    )

"""Pydantic-схемы, которые ходят между этапами пайплайна."""

from pydantic import BaseModel, Field


class Document(BaseModel):
    document_id: str
    source_name: str
    text: str

    @property
    def length(self) -> int:
        return len(self.text)


class Chunk(BaseModel):
    document_id: str
    source_name: str
    chunk_id: int
    text: str


class RetrievedChunk(Chunk):
    score: float = Field(description="Релевантность (чем больше, тем лучше)")


class RAGAnswer(BaseModel):
    question: str
    answer: str
    sources: list[RetrievedChunk] = []
    grounded: bool = Field(description="False, если релевантного контекста не нашлось")

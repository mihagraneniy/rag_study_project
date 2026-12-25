"""Pydantic-схемы, которые ходят между этапами пайплайна."""

from datetime import date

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

    # Метаданные стенограмм встреч (для обычных документов остаются пустыми)
    meeting_title: str | None = None
    meeting_date: date | None = None
    time_start: str | None = Field(default=None, description="Первый таймкод в чанке, чч:мм:сс")
    time_end: str | None = Field(default=None, description="Последний таймкод в чанке")
    speakers: list[str] = Field(default_factory=list)


class RetrievedChunk(Chunk):
    score: float = Field(description="Релевантность (чем больше, тем лучше)")


class RAGAnswer(BaseModel):
    question: str
    answer: str
    sources: list[RetrievedChunk] = []
    grounded: bool = Field(description="False, если релевантного контекста не нашлось")


class DocumentInfo(BaseModel):
    """Строка в описи материалов дела (GET /documents)."""

    document_id: str
    source_name: str
    length: int = Field(description="Число символов после очистки")


class RejectedFile(BaseModel):
    source_name: str
    reason: str = Field(description="Причина отказа, её увидит пользователь")


class UploadResult(BaseModel):
    """Ответ POST /documents. Зеркало UploadResult из frontend/app/types.ts."""

    accepted: list[DocumentInfo] = Field(default_factory=list)
    rejected: list[RejectedFile] = Field(default_factory=list)

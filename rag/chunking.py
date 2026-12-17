"""День 2: разбиение документов на чанки с overlap и метаданными."""

from rag.schemas import Chunk, Document


def chunk_document(document: Document, chunk_size: int, overlap: int) -> list[Chunk]:
    """TODO(день 2)."""
    raise NotImplementedError("rag_day02")


def chunk_documents(documents: list[Document], chunk_size: int, overlap: int) -> list[Chunk]:
    return [c for d in documents for c in chunk_document(d, chunk_size, overlap)]

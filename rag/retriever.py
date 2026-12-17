"""Semantic retrieval: вопрос -> embedding -> top-k чанков из Weaviate."""

from rag.schemas import RetrievedChunk


class Retriever:
    def retrieve(self, question: str, top_k: int) -> list[RetrievedChunk]:
        """TODO."""
        raise NotImplementedError

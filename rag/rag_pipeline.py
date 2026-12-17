"""Связка всех этапов: retrieval -> prompt -> LLM -> RAGAnswer."""

from rag.schemas import RAGAnswer


class RAGPipeline:
    def answer(self, question: str) -> RAGAnswer:
        """TODO."""
        raise NotImplementedError

"""Получение embeddings через OpenAI-совместимый API."""

from rag.config import Settings


class Embedder:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def embed(self, texts: list[str]) -> list[list[float]]:
        """TODO: вызов client.embeddings.create."""
        raise NotImplementedError

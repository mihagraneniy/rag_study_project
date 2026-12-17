"""День 1: загрузка документов из knowledge_base/ и базовая очистка текста."""

import logging
from pathlib import Path

from rag.schemas import Document

logger = logging.getLogger(__name__)

SUPPORTED_EXTENSIONS = {".txt", ".md"}


def clean_text(text: str) -> str:
    """Убирает лишние пробелы и пустые строки. TODO(день 1): доработать нормализацию."""
    raise NotImplementedError("rag_day01")


def load_documents(directory: Path) -> list[Document]:
    """Читает все поддерживаемые файлы из папки. TODO(день 1)."""
    raise NotImplementedError("rag_day01")

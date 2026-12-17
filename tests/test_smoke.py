"""Smoke-тесты каркаса: всё импортируется, CLI запускается без Weaviate и ключей."""

import importlib

import pytest

MODULES = [
    "rag.config",
    "rag.schemas",
    "rag.loader",
    "rag.chunking",
    "rag.embedder",
    "rag.weaviate_store",
    "rag.retriever",
    "rag.prompts",
    "rag.rag_pipeline",
]


@pytest.mark.parametrize("name", MODULES)
def test_module_imports(name: str) -> None:
    importlib.import_module(name)


def test_settings_defaults() -> None:
    from rag.config import Settings

    s = Settings(_env_file=None)
    assert 0 <= s.chunk_overlap < s.chunk_size
    assert s.top_k > 0


def test_cli_info(capsys: pytest.CaptureFixture[str]) -> None:
    from main import main

    assert main(["info"]) == 0
    assert "rag-weaviate" in capsys.readouterr().out

"""Тесты дня 1. Напиши тело теста и сними с него @todo."""

import pytest

todo = pytest.mark.skip(reason="TODO: rag_day01")


@todo
def test_clean_text_normalizes_spaces_and_lines() -> None:
    """Пробелы, табы, неразрывные пробелы, CRLF и пустые строки приведены к норме."""


@todo
def test_clean_text_keeps_transcript_line() -> None:
    """Строка «[00:41:12] Ирина: привет» не меняется."""


@todo
def test_decode_bytes_utf8_bom_and_cp1251() -> None:
    """Кириллица читается из обеих кодировок, BOM в текст не попадает."""


@todo
def test_decode_bytes_rejects_binary() -> None:
    """Байты с 0x00 -> DocumentError."""


@todo
def test_load_documents_skips_foreign_files() -> None:
    """README.md, .pdf и пустой файл не попадают в результат (папка через tmp_path)."""


@todo
def test_load_documents_survives_bad_file() -> None:
    """Плохой файл пропущен, остальные загружены, в caplog есть document.skipped."""


@todo
def test_load_documents_order_and_ids() -> None:
    """Порядок стабильный, document_id вложенного файла — «sub/a.txt»."""


@todo
def test_load_documents_missing_directory() -> None:
    """Папки нет -> FileNotFoundError."""

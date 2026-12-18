from datetime import date

from rag.schemas import Chunk
from rag.transcripts import meeting_from_filename, meeting_metadata, transcript_span

TEXT = """[00:41:12] Ирина Соколова: Релиз переносим на 24 декабря.
[00:41:20] Дмитрий: Я против, мы обещали двадцатое.
продолжение реплики без таймкода
[00:41:40] Олег (QA): Регресс на стейдже красный.
[00:42:05] Дмитрий: Ладно, пишу клиенту.
"""


def test_filename_with_transcript_suffix() -> None:
    d, title = meeting_from_filename("2026-12-17_planerka_otdela_transcript_whisper_large_v3.txt")
    assert d == date(2026, 12, 17)
    assert title == "Planerka otdela"


def test_filename_cyrillic() -> None:
    assert meeting_from_filename("2026-12-10 Синхрон с клиентом.md") == (
        date(2026, 12, 10),
        "Синхрон с клиентом",
    )


def test_filename_without_date() -> None:
    assert meeting_from_filename("hr_faq.txt") == (None, None)
    assert meeting_from_filename("2026-13-40_bad.txt") == (None, None)


def test_transcript_span() -> None:
    start, end, speakers = transcript_span(TEXT)
    assert (start, end) == ("00:41:12", "00:42:05")
    assert speakers == ["Ирина Соколова", "Дмитрий", "Олег (QA)"]


def test_plain_text_has_no_span() -> None:
    assert transcript_span("Обычный документ: без таймкодов.") == (None, None, [])


def test_metadata_fits_chunk_schema() -> None:
    name = "2026-12-17_planerka.txt"
    chunk = Chunk(
        document_id="d", source_name=name, chunk_id=0, text=TEXT, **meeting_metadata(name, TEXT)
    )
    assert chunk.meeting_date == date(2026, 12, 17)
    assert chunk.speakers[0] == "Ирина Соколова"

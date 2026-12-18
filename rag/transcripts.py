"""Метаданные стенограмм встреч.

Ожидаемый формат:
  * имя файла: ``ГГГГ-ММ-ДД_название[_transcript...].txt|md``
  * строки текста: ``[чч:мм:сс] Спикер: реплика`` (или ``[мм:сс]``)

Всё, что не подходит под формат, просто не попадает в метаданные.
"""

import re
from datetime import date

_FILENAME_RE = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2})[_\s-]+(?P<title>.+?)(?:[_\s-]+transcript.*)?\.(?:txt|md)$",
    re.IGNORECASE,
)
_LINE_RE = re.compile(
    r"^\s*\[(?P<time>\d{1,2}:\d{2}(?::\d{2})?)\]\s*(?P<speaker>[^:\n\]]{1,60}?)\s*:\s",
    re.MULTILINE,
)


def meeting_from_filename(source_name: str) -> tuple[date | None, str | None]:
    """'2026-12-17_planerka_otdela.txt' -> (date(2026, 12, 17), 'Planerka otdela')."""
    m = _FILENAME_RE.match(source_name)
    if not m:
        return None, None
    try:
        day = date.fromisoformat(m["date"])
    except ValueError:
        return None, None
    title = re.sub(r"[_\s]+", " ", m["title"]).strip()
    return day, (title[:1].upper() + title[1:]) if title else None


def transcript_span(text: str) -> tuple[str | None, str | None, list[str]]:
    """Первый и последний таймкод чанка и спикеры в порядке появления."""
    lines = list(_LINE_RE.finditer(text))
    if not lines:
        return None, None, []
    speakers: list[str] = []
    for m in lines:
        if m["speaker"] not in speakers:
            speakers.append(m["speaker"])
    return lines[0]["time"], lines[-1]["time"], speakers


def meeting_metadata(source_name: str, text: str) -> dict:
    """Поля для Chunk: meeting_title, meeting_date, time_start, time_end, speakers."""
    meeting_date, meeting_title = meeting_from_filename(source_name)
    time_start, time_end, speakers = transcript_span(text)
    return {
        "meeting_title": meeting_title,
        "meeting_date": meeting_date,
        "time_start": time_start,
        "time_end": time_end,
        "speakers": speakers,
    }

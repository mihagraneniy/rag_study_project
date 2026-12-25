"""HTTP API поверх RAG-пайплайна. Его вызывает фронтенд (frontend/).

Пока пайплайн не реализован, /ask отвечает заглушкой с grounded=False.
"""

import logging
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from pydantic import BaseModel, Field

from rag import __version__
from rag.config import Settings, get_settings
from rag.logging_setup import setup_logging
from rag.prompts import NO_CONTEXT_ANSWER
from rag.schemas import DocumentInfo, RAGAnswer, UploadResult

# С --reload uvicorn запускает API в отдельном процессе, и настройка логов из main.py
# туда не доходит. Поэтому настраиваем логи и здесь.
setup_logging(get_settings().log_level)
logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = 2 * 1024 * 1024  # тот же лимит, что в frontend/app/Testimony.tsx

# В тестах настройки подменяются через app.dependency_overrides[get_settings]
SettingsDep = Annotated[Settings, Depends(get_settings)]

app = FastAPI(title="RAG on Weaviate", version=__version__)


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int | None = Field(default=None, ge=1, le=20)


class HealthResponse(BaseModel):
    status: str
    version: str
    weaviate: bool


@app.get("/health")
def health() -> HealthResponse:
    from rag.weaviate_store import healthcheck

    ok = healthcheck(get_settings())
    return HealthResponse(status="ok", version=__version__, weaviate=ok)


@app.post("/ask")
def ask(req: AskRequest) -> RAGAnswer:
    # TODO: заменить на RAGPipeline(...).answer(req.question)
    return RAGAnswer(
        question=req.question,
        answer=f"{NO_CONTEXT_ANSWER} (заглушка: пайплайн ещё не подключён)",
        sources=[],
        grounded=False,
    )


@app.get("/documents")
def list_documents(settings: SettingsDep) -> list[DocumentInfo]:
    """Опись материалов дела: что сейчас лежит в базе знаний.

    TODO(день 1): load_documents(settings.knowledge_base_dir) -> список DocumentInfo.
    """
    # 501 фронтенд понимает как «ещё не реализовано» и показывает понятную надпись
    raise HTTPException(status_code=501, detail="rag_day01")


@app.post("/documents")
def upload_documents(files: list[UploadFile], settings: SettingsDep) -> UploadResult:
    """Приём показаний: сохраняет файлы в базу знаний.

    Плохой файл не ломает весь запрос: он попадает в rejected, ответ остаётся 200.
    Функция обычная, не async: FastAPI выполнит её в отдельном потоке, и чтение с диска
    не остановит остальные запросы.

    TODO(день 1) для каждого файла, причину отказа писать в rejected:
    1. имя: PurePosixPath((f.filename or "").replace("\\", "/")).name
       — защита от "../../etc/passwd"
    2. имя пустое или из SKIP_NAMES -> "недопустимое имя файла"
    3. расширение не из SUPPORTED_EXTENSIONS -> "принимаются только .txt и .md"
    4. data = f.file.read(MAX_UPLOAD_BYTES + 1), прочитано больше лимита -> "больше 2 МБ"
    5. parse_document(data, name, name), DocumentError -> текст ошибки
    6. (settings.knowledge_base_dir / name).open("xb"), записать исходные data;
       режим "x" не даёт перезаписать файл: FileExistsError -> "уже есть в деле"
    7. logger.info("upload.accepted name=%r chars=%d", ...)
       или logger.warning("upload.rejected name=%r reason=%s", ...)
    """
    raise HTTPException(status_code=501, detail="rag_day01")

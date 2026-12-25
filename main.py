"""CLI-точка входа.

python main.py info              — показать настройки и состояние базы знаний
python main.py load              — загрузить документы и показать их длину (день 1)
python main.py healthcheck       — проверить доступность Weaviate (exit code 0/1)
python main.py serve [--reload]  — запустить HTTP API (FastAPI) для фронтенда
"""

import argparse
import logging
import sys

from rag import __version__
from rag.config import get_settings
from rag.logging_setup import setup_logging

logger = logging.getLogger("rag")


def cmd_info() -> int:
    s = get_settings()
    # TODO(день 1): считать через iter_document_paths, сейчас сюда попадает README.md
    files = sorted(p.name for p in s.knowledge_base_dir.glob("*") if p.suffix in {".txt", ".md"})
    print(f"rag-weaviate {__version__}")
    print(f"knowledge_base: {s.knowledge_base_dir.resolve()} ({len(files)} файлов)")
    print(f"weaviate: {s.weaviate_host}:{s.weaviate_http_port} (grpc {s.weaviate_grpc_port})")
    print(f"chunk_size={s.chunk_size} overlap={s.chunk_overlap} top_k={s.top_k}")
    print(f"openai key: {'задан' if s.openai_api_key else 'НЕ задан'}")
    return 0


def cmd_load() -> int:
    """Показывает список документов и их длину.

    TODO(день 1):
    - load_documents(get_settings().knowledge_base_dir)
    - таблица через print: document_id | символов, в конце строка «Итого»
      (print — результат команды, logging — ход работы)
    - вернуть 0, если загружен хотя бы один документ, иначе 1
    """
    raise NotImplementedError("rag_day01")


def cmd_healthcheck() -> int:
    from rag.weaviate_store import healthcheck

    return 0 if healthcheck(get_settings()) else 1


def cmd_serve(reload: bool) -> int:
    import uvicorn

    s = get_settings()
    uvicorn.run("rag.api:app", host=s.api_host, port=s.api_port, reload=reload)
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="rag", description="RAG на Weaviate")
    parser.add_argument(
        "command", choices=["info", "load", "healthcheck", "serve"], nargs="?", default="info"
    )
    parser.add_argument("--reload", action="store_true", help="автоперезапуск API (dev)")
    args = parser.parse_args(argv)

    setup_logging(get_settings().log_level)
    if args.command == "serve":
        return cmd_serve(args.reload)
    commands = {"info": cmd_info, "load": cmd_load, "healthcheck": cmd_healthcheck}
    return commands[args.command]()


if __name__ == "__main__":
    sys.exit(main())

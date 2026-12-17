"""Работа с Weaviate: подключение, схема коллекции, запись и поиск чанков."""

import logging

import weaviate

from rag.config import Settings

logger = logging.getLogger(__name__)


def connect(settings: Settings) -> weaviate.WeaviateClient:
    return weaviate.connect_to_local(
        host=settings.weaviate_host,
        port=settings.weaviate_http_port,
        grpc_port=settings.weaviate_grpc_port,
    )


def healthcheck(settings: Settings) -> bool:
    """Проверяет, что Weaviate поднят и готов принимать запросы."""
    try:
        with connect(settings) as client:
            ready = client.is_ready()
            meta = client.get_meta()
            logger.info("Weaviate %s ready=%s", meta.get("version"), ready)
            return ready
    except Exception as exc:  # noqa: BLE001 — нам важен сам факт недоступности
        logger.error("Weaviate недоступен: %s", exc)
        return False


class WeaviateStore:
    """TODO: ensure_collection / upsert_chunks / search."""

    def __init__(self, client: weaviate.WeaviateClient, collection: str) -> None:
        self.client = client
        self.collection_name = collection

from fastapi.testclient import TestClient

from rag.api import app

client = TestClient(app)


def test_ask_stub_returns_rag_answer() -> None:
    r = client.post("/ask", json={"question": "Что такое RAG?"})
    assert r.status_code == 200
    body = r.json()
    assert body["question"] == "Что такое RAG?"
    assert body["grounded"] is False
    assert body["sources"] == []


def test_ask_rejects_empty_question() -> None:
    assert client.post("/ask", json={"question": ""}).status_code == 422


def test_health_without_weaviate() -> None:
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

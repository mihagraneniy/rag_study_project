"use client";

import { useState } from "react";
import type { RAGAnswer } from "./types";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<RAGAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!r.ok) throw new Error(`API вернул ${r.status}`);
      setResult((await r.json()) as RAGAnswer);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>RAG по базе знаний</h1>

      <form onSubmit={ask}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Задайте вопрос…"
          rows={3}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
          }}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Ищу…" : "Спросить"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <section>
          {!result.grounded && (
            <p className="warn">Релевантного контекста не найдено — ответ не опирается на базу.</p>
          )}
          <p className="answer">{result.answer}</p>

          {result.sources.length > 0 && (
            <>
              <h2>Источники</h2>
              <ol className="sources">
                {result.sources.map((s) => (
                  <li key={`${s.document_id}-${s.chunk_id}`}>
                    <div className="meta">
                      {s.source_name} · чанк {s.chunk_id} · {s.score.toFixed(2)}
                    </div>
                    <div className="snippet">{s.text}</div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
    </main>
  );
}
